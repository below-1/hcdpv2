<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <BlockSectionHeader
      title="2. Kompetensi Manajerial & Sosial Kultural"
      subtitle="8 Indikator (Skala Integer 1 - 5)"
      subtotal-label="Subtotal Manajerial"
      :subtotal="subtotal"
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
                <span class="text-caption text-grey-5">Nilai ASN:</span>
                <span class="text-weight-bold text-primary">{{ item.skor ?? '-' }}</span>
              </div>
              <q-slider
                :model-value="(item.skor as number) || 1"
                @update:model-value="onSkorChange(item, $event)"
                :min="1"
                :max="5"
                :step="1"
                label
                color="primary"
                :disable="locked || item.label === 'something wrong'"
              />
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
import type { LabelManajerial } from '@hcdp/domain'
import { LABEL_MANAJERIAL, manajerialRekomendasi } from '@hcdp/domain'
import { calcManajerialItemPreview, calcBlockSubtotal, calcSubResultManajerial } from '../../lib/preview'
import ItemRow from './ItemRow.vue'
import BlockSectionHeader from './BlockSectionHeader.vue'
import SubResultSection from './SubResultSection.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const labelOptions = LABEL_MANAJERIAL

const optionsKeterangan = ['Tidak Sesuai', 'Kurang Sesuai', 'Cukup Sesuai', 'Sangat Sesuai']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Sesuai': manajerialRekomendasi('Sangat Sesuai') || '',
  'Sesuai': manajerialRekomendasi('Sesuai') || '',
  'Cukup Sesuai': manajerialRekomendasi('Cukup Sesuai') || '',
  'Kurang Sesuai': manajerialRekomendasi('Kurang Sesuai') || '',
  'Tidak Sesuai': manajerialRekomendasi('Tidak Sesuai') || ''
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
  const labelVal = item.label as LabelManajerial | 'something wrong' | null
  return calcManajerialItemPreview(skorVal, std, labelVal)
}

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResultManajerial(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => manajerialRekomendasi(activeAutoKeterangan.value))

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
</style>
