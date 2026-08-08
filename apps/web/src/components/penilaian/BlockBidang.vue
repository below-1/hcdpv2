<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <q-card-section class="q-pa-md bg-stone-900 text-white row items-center justify-between">
      <div>
        <div class="text-h6 text-weight-bold">1. Kompetensi Bidang</div>
        <div class="text-caption text-grey-4">8 Kompetensi Bidang (Skala: KURANG / CUKUP / BAIK / BAIK SEKALI)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-grey-4">Subtotal Bidang</div>
        <div class="text-h6 text-weight-bold text-primary">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.kompetensiId" class="q-mb-md">
        <ItemRow
          :title="getKompetensiNama(item.kompetensiId)"
          :standard-text="getLevelWajib(item.kompetensiId)"
          :computed-label="getPreview(item).computedLabel"
          :nilai-konversi="getPreview(item).nilaiKonversi"
          :has-conflict="getPreview(item).hasConflict"
          :has-override="item.label !== null && item.label !== 'something wrong'"
          :is-wrong="item.label === 'something wrong'"
          :alasan="item.alasan ?? null"
          :disabled="locked"
          @update:is-wrong="onWrongToggle(item, $event)"
          @update:alasan="item.alasan = $event"
        >
          <template #input>
            <div class="q-gutter-xs">
              <div class="text-caption text-grey-5 q-mb-xs">Nilai Penilai:</div>
              <q-btn-toggle
                :model-value="item.skor as string"
                @update:model-value="onSkorChange(item, $event)"
                dense
                unelevated
                toggle-color="primary"
                toggle-text-color="dark"
                :disable="locked || item.label === 'something wrong'"
                :options="levelOptions"
              />
              <div class="text-caption text-grey-4 q-mt-xs deskripsi-text">
                <span class="text-weight-medium text-grey-5">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
              </div>
            </div>
          </template>

          <template #override>
            <div>
              <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Override Label Hasil:</div>
              <q-select
                :model-value="item.label === 'something wrong' ? null : item.label"
                @update:model-value="item.label = $event"
                dense
                outlined
                clearable
                :disable="locked || item.label === 'something wrong'"
                :options="labelOptions"
                placeholder="Auto kalkulasi"
              />
            </div>
          </template>
        </ItemRow>
      </div>
    </q-card-section>

    <!-- Sub Result Section -->
    <q-separator />
    <q-card-section class="q-pa-md bg-stone-900 text-white">
      <div class="row items-center justify-between">
        <div>
          <div class="text-subtitle1 text-weight-bold">Sub Hasil Dimensi — Kompetensi Bidang</div>
          <div class="text-caption text-grey-4">Ringkasan skor, keterangan, rekomendasi, dan jalur pengembangan</div>
        </div>
        <div class="text-right">
          <div class="text-caption text-grey-4">Total Skor (Skala Level)</div>
          <div class="text-h6 text-weight-bold text-primary">{{ subResult.totalSkor !== null ? subResult.totalSkor : '-' }}</div>
        </div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md q-gutter-y-md">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Keterangan (Otomatis / Override):</div>
          <q-input
            v-model="overrideKeterangan"
            dense
            outlined
            :disable="locked"
            :placeholder="subResult.keterangan || 'Belum diisi'"
          />
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Jalur Pendidikan:</div>
          <q-select
            v-model="jalurPendidikan"
            dense
            outlined
            clearable
            :disable="locked"
            :options="['Tugas Belajar']"
            placeholder="Pilih Jalur Pendidikan"
          />
        </div>
      </div>

      <div>
        <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Rekomendasi (Otomatis / Override):</div>
        <q-input
          v-model="overrideRekomendasi"
          type="textarea"
          rows="3"
          dense
          outlined
          :disable="locked"
          :placeholder="subResult.rekomendasi || 'Belum diisi'"
        />
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Jalur Pelatihan — Klasikal (Pilihan Ganda):</div>
          <q-select
            v-model="jalurKlasikal"
            multiple
            use-chips
            dense
            outlined
            :disable="locked"
            :options="optionsKlasikal"
            placeholder="Pilih pelatihan klasikal..."
          />
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Jalur Pelatihan — Non Klasikal (Pilihan Ganda):</div>
          <q-select
            v-model="jalurNonKlasikal"
            multiple
            use-chips
            dense
            outlined
            :disable="locked"
            :options="optionsNonKlasikal"
            placeholder="Pilih pelatihan non klasikal..."
          />
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SaveKompetensi, StandarDTO, KompetensiDTO } from '@hcdp/contract'
import type { LevelBidang, LabelBidang, JalurPendidikan, JalurKlasikal, JalurNonKlasikal } from '@hcdp/domain'
import { LEVEL_BIDANG_ORDER, LABEL_BIDANG, JALUR_KLASIKAL, JALUR_NON_KLASIKAL } from '@hcdp/domain'
import { calcBidangItemPreview, calcBlockSubtotal, calcSubResultBidang } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const levelOptions = LEVEL_BIDANG_ORDER.map(l => ({ label: l, value: l }))
const labelOptions = LABEL_BIDANG
const optionsKlasikal = JALUR_KLASIKAL
const optionsNonKlasikal = JALUR_NON_KLASIKAL

const overrideKeterangan = ref<string | null>(null)
const overrideRekomendasi = ref<string | null>(null)
const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

const subResult = computed(() => {
  const levels = props.items.map(item => item.skor as LevelBidang | null)
  return calcSubResultBidang(
    levels,
    overrideKeterangan.value,
    overrideRekomendasi.value,
    {
      pendidikan: jalurPendidikan.value,
      klasikal: jalurKlasikal.value,
      nonKlasikal: jalurNonKlasikal.value
    }
  )
})

function getKompetensiNama(kompetensiId: string): string {
  const k = props.kompetensiList.find(x => x.id === kompetensiId)
  return k ? `${k.kode} - ${k.nama}` : kompetensiId
}

function getLevelWajib(kompetensiId: string): LevelBidang | null {
  const b = props.snapshot.bidangs.find(x => x.kompetensiId === kompetensiId)
  return (b?.levelWajib as LevelBidang) ?? null
}

function getPreview(item: SaveKompetensi) {
  const lw = getLevelWajib(item.kompetensiId)
  const skorVal = item.skor as LevelBidang | null
  const labelVal = item.label as LabelBidang | 'something wrong' | null
  return calcBidangItemPreview(item.kompetensiId, skorVal, lw, labelVal)
}

const subtotal = computed(() => {
  const scores = props.items.map(item => getPreview(item).nilaiKonversi)
  return calcBlockSubtotal(scores)
})

function onSkorChange(item: SaveKompetensi, val: string) {
  item.skor = val as LevelBidang
}

function onWrongToggle(item: SaveKompetensi, isWrong: boolean) {
  if (isWrong) {
    item.label = 'something wrong'
  } else {
    item.label = null
    item.alasan = null
  }
}
</script>

<style scoped>
.block-card {
  border-radius: 8px;
}
</style>
