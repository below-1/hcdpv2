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
        <div class="row items-center q-gutter-x-sm">
          <q-btn
            v-if="isKeteranganOverridden || isRekomendasiOverridden"
            flat
            dense
            no-caps
            icon="autorenew"
            color="warning"
            label="Reset Semua ke Otomatis"
            @click="resetAllSubResult"
            class="q-mr-sm"
          />
          <div class="text-right">
            <div class="text-caption text-grey-4">Total Skor (Skala Level)</div>
            <div class="text-h6 text-weight-bold text-primary">{{ totalSkorLevel !== null ? totalSkorLevel : '-' }}</div>
          </div>
        </div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md q-gutter-y-md">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-grey-5 text-weight-medium">Keterangan:</span>
            <q-badge v-if="isKeteranganOverridden" color="warning" text-color="dark" dense size="sm" class="text-caption">
              Manual Override
            </q-badge>
            <q-badge v-else color="positive" dense size="sm" class="text-caption">
              Otomatis
            </q-badge>
          </div>
          <q-input
            :model-value="effectiveKeterangan"
            @update:model-value="onKeteranganInput"
            dense
            outlined
            :disable="locked"
            placeholder="Otomatis terisi..."
          >
            <template #append v-if="isKeteranganOverridden">
              <q-btn flat round dense icon="autorenew" color="warning" @click="resetKeterangan">
                <q-tooltip>Reset Keterangan ke Otomatis</q-tooltip>
              </q-btn>
            </template>
          </q-input>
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
        <div class="row items-center justify-between q-mb-xs">
          <span class="text-caption text-grey-5 text-weight-medium">Rekomendasi:</span>
          <q-badge v-if="isRekomendasiOverridden" color="warning" text-color="dark" dense size="sm" class="text-caption">
            Manual Override
          </q-badge>
          <q-badge v-else color="positive" dense size="sm" class="text-caption">
            Otomatis
          </q-badge>
        </div>
        <q-input
          :model-value="effectiveRekomendasi"
          @update:model-value="onRekomendasiInput"
          type="textarea"
          rows="3"
          dense
          outlined
          :disable="locked"
          placeholder="Otomatis terisi..."
        >
          <template #append v-if="isRekomendasiOverridden">
            <q-btn flat round dense icon="autorenew" color="warning" @click="resetRekomendasi">
              <q-tooltip>Reset Rekomendasi ke Otomatis</q-tooltip>
            </q-btn>
          </template>
        </q-input>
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

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)
const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

const levels = computed(() => props.items.map(item => item.skor as LevelBidang | null))

const autoSubResult = computed(() => calcSubResultBidang(levels.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const isKeteranganOverridden = computed(() => customKeterangan.value !== null && customKeterangan.value !== autoSubResult.value.keterangan)
const isRekomendasiOverridden = computed(() => customRekomendasi.value !== null && customRekomendasi.value !== autoSubResult.value.rekomendasi)

const effectiveKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan ?? '')
const effectiveRekomendasi = computed(() => customRekomendasi.value ?? autoSubResult.value.rekomendasi ?? '')

function onKeteranganInput(val: string | number | null) {
  const strVal = String(val ?? '')
  if (strVal === autoSubResult.value.keterangan) {
    customKeterangan.value = null
  } else {
    customKeterangan.value = strVal
  }
}

function onRekomendasiInput(val: string | number | null) {
  const strVal = String(val ?? '')
  if (strVal === autoSubResult.value.rekomendasi) {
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
