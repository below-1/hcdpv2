<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <q-card-section class="q-pa-md bg-stone-900 text-white row items-center justify-between">
      <div>
        <div class="text-h6 text-weight-bold">5. Syarat Jabatan</div>
        <div class="text-caption text-grey-4">5 Persyaratan (Pangkat, Pendidikan, Bidang Ilmu, Pengalaman, Predikat SKP)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-grey-4">Subtotal Syarat</div>
        <div class="text-h6 text-weight-bold text-primary">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.item" class="q-mb-md">
        <ItemRow
          :title="getItemTitle(item.item)"
          :standard-text="isKosong(item.item) ? 'no requirement' : getStandarText(item.item)"
          :subtitle="`Nilai ASN: ${getAsnValue(item.item)}`"
          :computed-label="getComputedLabel(item)"
          :nilai-konversi="getPreview(item).nilaiKonversi"
          :has-override="(item.item === 'pangkat' || item.item === 'jenjangPendidikan') && !!item.skalaNilai && item.skalaNilai !== 'something wrong'"
          :is-wrong="item.skalaNilai === 'something wrong'"
          :alasan="item.catatan ?? null"
          :disabled="locked"
          @update:is-wrong="onWrongToggle(item, $event)"
          @update:alasan="item.catatan = $event"
        >
          <template #input>
            <div v-if="!isKosong(item.item)">
              <!-- Manual inputs for pengalaman & bidangIlmu -->
              <div v-if="item.item === 'pengalaman' || item.item === 'bidangIlmu'" class="q-gutter-xs">
                <div class="text-caption text-grey-5">Penilaian Manual:</div>
                <q-btn-toggle
                  :model-value="item.skalaNilai as string"
                  @update:model-value="item.skalaNilai = $event as SkalaSyarat"
                  dense
                  unelevated
                  toggle-color="primary"
                  toggle-text-color="dark"
                  :disable="locked || item.skalaNilai === 'something wrong'"
                  :options="manualOptions"
                />
              </div>

              <!-- Auto calculation for pangkat, jenjangPendidikan, predikatSKP -->
              <div v-else class="q-gutter-xs">
                <div class="text-caption text-grey-5">Kalkulasi Auto:</div>
                <q-chip dense color="stone" text-color="white" class="text-weight-bold">
                  {{ getAutoLabel(item.item) || 'Beberapa data kosong' }}
                </q-chip>
              </div>

              <div class="text-caption text-grey-4 q-mt-xs deskripsi-text">
                <span class="text-weight-medium text-grey-5">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
              </div>
            </div>
            <div v-else class="text-caption text-grey-6 italic">
              Syarat kosong - tidak perlu dinilai
            </div>
          </template>

          <template #override v-if="!isKosong(item.item) && (item.item === 'pangkat' || item.item === 'jenjangPendidikan')">
            <div>
              <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Override Hasil Syarat:</div>
              <q-select
                :model-value="item.skalaNilai === 'something wrong' ? null : item.skalaNilai"
                @update:model-value="item.skalaNilai = $event as SkalaSyarat"
                dense
                outlined
                clearable
                emit-value
                map-options
                :disable="locked || item.skalaNilai === 'something wrong'"
                :options="rankOptions"
                placeholder="Auto kalkulasi"
              />
            </div>
          </template>
        </ItemRow>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SaveSyarat, StandarDTO, AsnSnapshotDTO } from '@hcdp/contract'
import type { ItemSyarat, SkalaSyarat } from '@hcdp/domain'
import { SKALA_SYARAT_MANUAL, SKALA_SYARAT_RANK } from '@hcdp/domain'
import { calcSyaratAutoLabel, calcSyaratItemPreview, calcBlockSubtotal } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveSyarat[]
  snapshot: StandarDTO
  asnSnapshot: AsnSnapshotDTO
  locked?: boolean
}>()

const manualOptions = SKALA_SYARAT_MANUAL.map(s => ({ label: s, value: s }))
const rankOptions = SKALA_SYARAT_RANK.map(s => ({ label: s, value: s }))

function getItemTitle(item: ItemSyarat): string {
  switch (item) {
    case 'pangkat': return 'Pangkat / Golongan Ruang'
    case 'jenjangPendidikan': return 'Jenjang Pendidikan'
    case 'bidangIlmu': return 'Bidang Ilmu Pendidikan'
    case 'pengalaman': return 'Pengalaman Kerja'
    case 'predikatSKP': return 'Predikat Performance / SKP'
  }
}

function getStandarText(item: ItemSyarat): string | null {
  const s = props.snapshot.syarats.find(x => x.item === item)
  return s ? s.nilai : null
}

function isKosong(item: ItemSyarat): boolean {
  const text = getStandarText(item)
  return !text || text.trim() === ''
}

function getAutoLabel(item: ItemSyarat): string | null {
  const syaratText = getStandarText(item)
  const asnData = {
    golonganRuang: props.asnSnapshot.golonganRuang ?? null,
    pendidikanTerakhir: props.asnSnapshot.pendidikanTerakhir ?? null,
    kategoriNilaiSKP: props.asnSnapshot.kategoriNilaiSKP ?? null
  }
  return calcSyaratAutoLabel(item, asnData, syaratText)
}

function getAsnValue(item: ItemSyarat): string {
  const a = props.asnSnapshot
  switch (item) {
    case 'pangkat': {
      const pangkat = a.pangkat ?? '-'
      const golongan = a.golonganRuang ?? '-'
      return `${pangkat} (${golongan})`
    }
    case 'jenjangPendidikan': return a.pendidikanTerakhir ?? '-'
    case 'bidangIlmu': return a.bidangKeilmuan ?? '-'
    case 'pengalaman': return a.pengalamanJabatan ?? '-'
    case 'predikatSKP': return a.kategoriNilaiSKP ?? '-'
  }
}

function getComputedLabel(item: SaveSyarat): string | null {
  if (item.skalaNilai === 'something wrong') return 'something wrong'
  if (item.skalaNilai) {
    return typeof item.skalaNilai === 'string'
      ? item.skalaNilai
      : ((item.skalaNilai as any).value ?? String(item.skalaNilai))
  }
  return getAutoLabel(item.item)
}

function getPreview(item: SaveSyarat) {
  const empty = isKosong(item.item)
  const effectiveSkala = item.skalaNilai ?? (getAutoLabel(item.item) as SkalaSyarat | null)
  return calcSyaratItemPreview(item.item, effectiveSkala, empty)
}

const subtotal = computed(() => {
  const scores = props.items.map(item => getPreview(item).nilaiKonversi)
  return calcBlockSubtotal(scores)
})

function onWrongToggle(item: SaveSyarat, isWrong: boolean) {
  if (isWrong) {
    item.skalaNilai = 'something wrong'
  } else {
    item.skalaNilai = null
    item.catatan = null
  }
}
</script>

<style scoped>
.block-card {
  border-radius: 8px;
}
</style>
