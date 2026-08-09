<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <BlockSectionHeader
      title="5. Syarat Jabatan"
      subtitle="5 Persyaratan (Pangkat, Pendidikan, Bidang Ilmu, Pengalaman, Predikat SKP)"
      subtotal-label="Subtotal Syarat"
      :subtotal="subtotal"
    />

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

    <SubResultSection
      total-label="Total Skor Syarat"
      :total-skor="totalSkorLevel"
      :keterangan="effectiveKeterangan"
      :rekomendasi="effectiveRekomendasi"
      :is-keterangan-overridden="isKeteranganOverridden"
      :is-rekomendasi-overridden="isRekomendasiOverridden"
      :options-keterangan="optionsKeterangan"
      :options-rekomendasi-map="optionsRekomendasiMap"
      :locked="locked"
      @update:keterangan="onKeteranganSelect"
      @update:rekomendasi="onRekomendasiInput"
      @update:rekomendasi-category="onRekomendasiCategorySelect"
      @reset-keterangan="resetKeterangan"
      @reset-rekomendasi="resetRekomendasi"
      @reset-all="resetAllSubResult"
    />
  </q-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SaveSyarat, StandarDTO, AsnSnapshotDTO } from '@hcdp/contract'
import type { ItemSyarat, SkalaSyarat } from '@hcdp/domain'
import { SKALA_SYARAT_MANUAL, SKALA_SYARAT_RANK, syaratRekomendasi } from '@hcdp/domain'
import { calcSyaratAutoLabel, calcSyaratItemPreview, calcBlockSubtotal, calcSubResultSyarat } from '../../lib/preview'
import ItemRow from './ItemRow.vue'
import BlockSectionHeader from './BlockSectionHeader.vue'
import SubResultSection from './SubResultSection.vue'

const props = defineProps<{
  items: SaveSyarat[]
  snapshot: StandarDTO
  asnSnapshot: AsnSnapshotDTO
  locked?: boolean
}>()

const manualOptions = SKALA_SYARAT_MANUAL.map(s => ({ label: s, value: s }))
const rankOptions = SKALA_SYARAT_RANK.map(s => ({ label: s, value: s }))

const optionsKeterangan = ['Tidak Sesuai', 'Kurang Sesuai', 'Cukup Sesuai', 'Sangat Sesuai']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Sesuai': syaratRekomendasi('Sangat Sesuai') || '',
  'Cukup Sesuai': syaratRekomendasi('Cukup Sesuai') || '',
  'Kurang Sesuai': syaratRekomendasi('Kurang Sesuai') || '',
  'Tidak Sesuai': syaratRekomendasi('Tidak Sesuai') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)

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
  if (item.skalaNilai) return item.skalaNilai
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

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResultSyarat(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => syaratRekomendasi(activeAutoKeterangan.value))

const isKeteranganOverridden = computed(() => customKeterangan.value !== null && customKeterangan.value !== autoSubResult.value.keterangan)
const isRekomendasiOverridden = computed(() => customRekomendasi.value !== null && customRekomendasi.value !== autoRekomendasiFromKet.value)

const effectiveKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan ?? '')
const effectiveRekomendasi = computed(() => customRekomendasi.value ?? autoRekomendasiFromKet.value ?? '')

function onKeteranganSelect(val: string | null) {
  if (!val || val === autoSubResult.value.keterangan) {
    customKeterangan.value = null
  } else {
    customKeterangan.value = val
  }
}

function onRekomendasiCategorySelect(catKey: string | null) {
  if (!catKey) return
  const text = optionsRekomendasiMap[catKey]
  if (text) {
    onRekomendasiInput(text)
  }
}

function onRekomendasiInput(val: string | number | null) {
  const strVal = String(val ?? '')
  if (strVal === autoRekomendasiFromKet.value) {
    customRekomendasi.value = null
  } else {
    customRekomendasi.value = strVal
  }
}

function resetKeterangan() {
  customKeterangan.value = null
}

function resetRekomendasi() {
  customRekomendasi.value = null
}

function resetAllSubResult() {
  resetKeterangan()
  resetRekomendasi()
}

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
