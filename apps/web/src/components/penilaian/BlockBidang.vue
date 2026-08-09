<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <BlockSectionHeader
      title="1. Kompetensi Bidang"
      subtitle="8 Kompetensi Bidang (Skala: KURANG / CUKUP / BAIK / BAIK SEKALI)"
      subtotal-label="Subtotal Bidang"
      :subtotal="subtotal"
    />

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
              <div class="text-caption text-subtle q-mb-xs">Nilai Penilai:</div>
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
              <div class="text-caption text-subtle q-mt-xs deskripsi-text">
                <span class="text-weight-medium text-subtle">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
              </div>
            </div>
          </template>

          <template #override>
            <div>
              <div class="text-caption text-subtle q-mb-xs text-weight-medium">Override Label Hasil:</div>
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

    <SubResultSection
      total-label="Total Skor Level"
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
import { ref, computed } from 'vue'
import type { SaveKompetensi, StandarDTO, KompetensiDTO } from '@hcdp/contract'
import type { LevelBidang, LabelBidang } from '@hcdp/domain'
import { LEVEL_BIDANG_ORDER, LABEL_BIDANG, bidangRekomendasi } from '@hcdp/domain'
import { calcBidangItemPreview, calcBlockSubtotal, calcSubResultBidang } from '../../lib/preview'
import ItemRow from './ItemRow.vue'
import BlockSectionHeader from './BlockSectionHeader.vue'
import SubResultSection from './SubResultSection.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const levelOptions = LEVEL_BIDANG_ORDER.map(l => ({ label: l, value: l }))
const labelOptions = LABEL_BIDANG

const optionsKeterangan = ['Kurang Unggul', 'Cukup Unggul', 'Unggul', 'Sangat Unggul']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Unggul': bidangRekomendasi('Sangat Unggul') || '',
  'Unggul': bidangRekomendasi('Unggul') || '',
  'Cukup Unggul': bidangRekomendasi('Cukup Unggul') || '',
  'Kurang Unggul': bidangRekomendasi('Kurang Unggul') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)

const levels = computed(() => props.items.map(item => item.skor as LevelBidang | null))

const autoSubResult = computed(() => calcSubResultBidang(levels.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => bidangRekomendasi(activeAutoKeterangan.value))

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
