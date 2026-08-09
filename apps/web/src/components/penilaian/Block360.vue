<template>
  <q-card flat bordered class="q-mb-lg block-card border-360">
    <BlockSectionHeader
      title="3. Penilaian Umpan Balik 360°"
      subtitle="8 Indikator Evaluasi Rekan / Atasan / Bawahan (Skala Decimal 1.0 - 5.0)"
      subtotal-label="Subtotal 360°"
      :subtotal="subtotal"
      badge="INSTRUMEN 360°"
      tone="teal"
    />

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.kompetensiId" class="q-mb-md">
        <ItemRow
          :title="getKompetensiNama(item.kompetensiId)"
          :standard-text="getNilaiStandard(item.kompetensiId)?.toString() ?? null"
          :computed-label="getPreview(item).computedLabel"
          :nilai-konversi="getPreview(item).nilaiKonversi"
          :has-conflict="getPreview(item).hasConflict"
          :has-override="item.label !== null && item.label !== 'something wrong'"
          :is-wrong="item.label === 'something wrong'"
          :alasan="item.alasan"
          :disabled="locked"
          @update:is-wrong="onWrongToggle(item, $event)"
          @update:alasan="item.alasan = $event"
        >
          <template #input>
            <div class="q-gutter-xs">
              <div class="row items-center justify-between">
                <span class="text-caption text-subtle">Nilai 360°:</span>
                <span class="text-weight-bold text-teal-4">{{ item.skor ?? '-' }}</span>
              </div>
              <q-slider
                :model-value="(item.skor as number) || 1"
                @update:model-value="onSkorChange(item, $event)"
                :min="1"
                :max="5"
                :step="0.1"
                label
                color="teal-4"
                :disable="locked || item.label === 'something wrong'"
              />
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
import type { Label360 } from '@hcdp/domain'
import { LABEL_360, sub360Rekomendasi } from '@hcdp/domain'
import { calc360ItemPreview, calcBlockSubtotal, calcSubResult360 } from '../../lib/preview'
import ItemRow from './ItemRow.vue'
import BlockSectionHeader from './BlockSectionHeader.vue'
import SubResultSection from './SubResultSection.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const labelOptions = LABEL_360

const optionsKeterangan = ['Kurang', 'Cukup', 'Baik', 'Sangat Baik']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Baik': sub360Rekomendasi('Sangat Baik') || '',
  'Baik': sub360Rekomendasi('Baik') || '',
  'Cukup': sub360Rekomendasi('Cukup') || '',
  'Kurang': sub360Rekomendasi('Kurang') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)

function getKompetensiNama(kompetensiId: string): string {
  const k = props.kompetensiList.find(x => x.id === kompetensiId)
  return k ? `${k.kode} - ${k.nama}` : kompetensiId
}

function getNilaiStandard(kompetensiId: string): number | null {
  const ov = props.snapshot.overrides.find(x => x.kompetensiId === kompetensiId)
  return ov ? ov.nilaiStandard : 3.0
}

function getPreview(item: SaveKompetensi) {
  const std = getNilaiStandard(item.kompetensiId)
  const skorVal = typeof item.skor === 'number' ? item.skor : null
  const labelVal = item.label as Label360 | 'something wrong' | null
  return calc360ItemPreview(skorVal, std, labelVal)
}

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResult360(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => sub360Rekomendasi(activeAutoKeterangan.value))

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

const subtotal = computed(() => {
  return calcBlockSubtotal(scores.value)
})

function onSkorChange(item: SaveKompetensi, val: number | null) {
  item.skor = val ?? 1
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
.border-360 {
  border: 1px solid oklch(60% 0.12 180 / 0.4);
}
</style>
