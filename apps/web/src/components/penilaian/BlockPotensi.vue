<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <BlockSectionHeader
      title="6. Penilaian Potensi Dimensi"
      subtitle="13 Item Nilai Potensi (Skala Integer 0 - 100). Tanpa standar baseline."
      subtotal-label="Subtotal Potensi (Rata-Rata)"
      :subtotal="averageScore"
    />

    <q-card-section class="q-pa-md">
      <div class="row q-col-gutter-md">
        <div
          v-for="key in POTENSI_ITEM_KEYS"
          :key="key"
          class="col-12 col-sm-6 col-md-4 col-lg-3"
        >
          <q-card flat bordered class="q-pa-sm item-card bg-card">
            <div class="row items-center justify-between q-mb-xs">
              <q-badge color="primary" text-color="dark" class="text-weight-bold text-subtitle2 q-px-sm">
                {{ key }}
              </q-badge>

              <span
                class="text-caption text-weight-bold"
                :class="getItemStatusClass(localItems[key])"
              >
                {{ getItemStatusLabel(localItems[key]) }}
              </span>
            </div>

            <q-input
              v-model.number="localItems[key]"
              type="number"
              dense
              outlined
              :min="0"
              :max="100"
              :step="1"
              :disable="locked"
              :rules="[
                val => val !== null && val !== undefined && val !== '' || 'Wajib diisi',
                val => Number.isInteger(Number(val)) || 'Harus integer',
                val => (Number(val) >= 0 && Number(val) <= 100) || 'Nilai 0 - 100'
              ]"
              hide-bottom-space
              @update:model-value="onItemChange"
            />
          </q-card>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { POTENSI_ITEM_KEYS, type PotensiItemKey } from '@hcdp/domain'
import BlockSectionHeader from './BlockSectionHeader.vue'

const props = defineProps<{
  items: Record<PotensiItemKey, number>
  locked?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:items', val: Record<PotensiItemKey, number>): void
}>()

const localItems = reactive<Record<PotensiItemKey, number>>({
  KB: props.items?.KB ?? 0,
  KK: props.items?.KK ?? 0,
  MM: props.items?.MM ?? 0,
  PK: props.items?.PK ?? 0,
  POL: props.items?.POL ?? 0,
  TEG: props.items?.TEG ?? 0,
  PD: props.items?.PD ?? 0,
  KD: props.items?.KD ?? 0,
  TAAT: props.items?.TAAT ?? 0,
  SE: props.items?.SE ?? 0,
  DTS: props.items?.DTS ?? 0,
  MB: props.items?.MB ?? 0,
  ID: props.items?.ID ?? 0
})

watch(
  () => props.items,
  (newVal) => {
    if (newVal) {
      for (const k of POTENSI_ITEM_KEYS) {
        localItems[k] = newVal[k] ?? 0
      }
    }
  },
  { deep: true }
)

const averageScore = computed(() => {
  let sum = 0
  let validCount = 0
  for (const k of POTENSI_ITEM_KEYS) {
    const val = localItems[k]
    if (val !== undefined && val !== null && Number.isInteger(Number(val)) && val >= 0 && val <= 100) {
      sum += Number(val)
      validCount++
    }
  }
  if (validCount < POTENSI_ITEM_KEYS.length) return null
  return Number((sum / POTENSI_ITEM_KEYS.length).toFixed(2))
})

function getItemStatusClass(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return 'text-negative'
  if (val < 0 || val > 100 || !Number.isInteger(Number(val))) return 'text-negative'
  if (val >= 80) return 'text-positive'
  if (val >= 60) return 'text-positive'
  return 'text-warning'
}

function getItemStatusLabel(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return 'Invalid'
  if (val < 0 || val > 100 || !Number.isInteger(Number(val))) return 'Out of bounds'
  return `${val} / 100`
}

function onItemChange() {
  emit('update:items', { ...localItems })
}
</script>

<style scoped>
.item-card {
  border-radius: 6px;
}
</style>
