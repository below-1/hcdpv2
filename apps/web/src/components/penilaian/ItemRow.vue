<template>
  <q-card flat bordered class="q-mb-md item-row-card" :class="{ 'bg-grey-10': $q.dark.isActive }">
    <q-card-section class="q-pa-md">
      <div class="row items-center justify-between q-col-gutter-sm">
        <!-- 1. Title & Standard / ASN Snapshot -->
        <div class="col-12 col-md-5">
          <div class="text-subtitle1 text-weight-bold">{{ title }}</div>
          <div class="column q-gutter-y-xs q-mt-xs">
            <div v-if="standardText" class="row items-center q-gutter-x-xs">
              <q-chip size="sm" color="stone" text-color="white" class="q-ma-none text-weight-bold">
                Standar: {{ standardText }}
              </q-chip>
            </div>
            <div v-if="subtitle" class="row items-center q-gutter-x-xs">
              <span class="text-body2 text-weight-bold text-primary">{{ subtitle }}</span>
            </div>
          </div>
        </div>

        <!-- 2. Main Evaluator Input -->
        <div class="col-12 col-md-4">
          <slot name="input"></slot>
        </div>

        <!-- 3. Result, Conversion Score, & 3-Dots Action Menu -->
        <div class="col-12 col-md-3 row items-center justify-end no-wrap q-gutter-x-xs">
          <!-- Active Status Indicator Badges -->
          <div class="row items-center q-gutter-x-xs">
            <q-chip v-if="isWrong || computedLabel === 'something wrong'" dense size="xs" color="negative" text-color="white">
              Masalah
            </q-chip>
            <q-chip v-else-if="hasOverride" dense size="xs" color="warning" text-color="dark">
              Override
            </q-chip>

            <!-- Result Label & Conversion Score -->
            <q-badge :color="labelColor" class="q-px-sm q-py-xs text-caption">
              {{ computedLabel || 'Belum dinilai' }}
            </q-badge>
            <q-chip dense size="sm" outline color="primary" class="text-weight-bold">
              Konversi: {{ nilaiKonversi ?? '-' }}
            </q-chip>
          </div>

          <!-- 3-Dots Menu Button -->
          <q-btn flat round dense icon="more_vert" color="grey-6">
            <q-tooltip>Opsi Lanjutan & Override</q-tooltip>
            <q-menu anchor="bottom end" self="top end" class="q-pa-md" style="min-width: 260px;">
              <div class="text-subtitle2 text-weight-bold q-mb-sm">Opsi Lanjutan</div>

              <!-- Optional Override Selector Slot -->
              <div v-if="$slots.override" class="q-mb-md">
                <slot name="override"></slot>
              </div>

              <!-- Something Wrong / Anomaly Reporting Section -->
              <SomethingWrong
                :is-wrong="isWrong"
                :alasan="alasan"
                :disabled="disabled"
                @update:is-wrong="$emit('update:isWrong', $event)"
                @update:alasan="$emit('update:alasan', $event)"
              />
            </q-menu>
          </q-btn>
        </div>
      </div>

      <!-- Conflict Warning Banner (if override doesn't match auto calculation) -->
      <div v-if="hasConflict" class="text-caption text-warning q-mt-xs text-weight-medium text-right">
        <q-icon name="warning" size="xs" /> Override tidak sesuai kalkulasi
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SomethingWrong from './SomethingWrong.vue'

const props = defineProps<{
  title: string
  standardText?: string | null | undefined
  subtitle?: string | null | undefined
  computedLabel?: string | null | undefined
  nilaiKonversi?: number | null | undefined
  hasConflict?: boolean
  isWrong: boolean
  alasan?: string | null | undefined
  disabled?: boolean
  hasOverride?: boolean
}>()

defineEmits<{
  (e: 'update:isWrong', val: boolean): void
  (e: 'update:alasan', val: string): void
}>()

const labelColor = computed(() => {
  const lbl = typeof props.computedLabel === 'string' ? props.computedLabel : (props.computedLabel ? String(props.computedLabel) : '')
  if (props.isWrong || lbl === 'something wrong') return 'negative'
  if (!lbl) return 'grey-7'
  if (lbl.includes('Diatas')) return 'positive'
  if (lbl.includes('Sesuai') || lbl.includes('Lebih Tinggi')) return 'primary'
  return 'warning'
})
</script>

<style scoped>
.item-row-card {
  border-radius: 8px;
}
</style>
