<template>
  <q-card flat bordered class="q-mb-md item-row-card" :class="{ 'bg-grey-10': $q.dark.isActive }">
    <q-card-section class="q-pa-md">
      <div class="row items-center justify-between q-col-gutter-sm">
        <!-- Title & StandardInfo -->
        <div class="col-12 col-md-5">
          <div class="text-subtitle1 text-weight-bold">{{ title }}</div>
          <div v-if="standardText" class="text-caption text-grey-6 q-mt-xs">
            Standar: <q-chip size="sm" dense color="stone" text-color="white">{{ standardText }}</q-chip>
          </div>
          <div v-if="subtitle" class="text-caption text-grey-5 q-mt-xs">{{ subtitle }}</div>
        </div>

        <!-- Inputs / Controls Slot -->
        <div class="col-12 col-md-4">
          <slot name="input"></slot>
        </div>

        <!-- Live Label & Conversion Score -->
        <div class="col-12 col-md-3 text-right">
          <div class="row items-center justify-end q-gutter-x-xs">
            <q-badge
              :color="labelColor"
              class="q-px-sm q-py-xs text-caption"
            >
              {{ computedLabel || 'Belum dinilai' }}
            </q-badge>
            <q-chip dense size="sm" outline color="primary" class="text-weight-bold">
              Konversi: {{ nilaiKonversi ?? '-' }}
            </q-chip>
          </div>

          <!-- Conflict Hint Banner -->
          <div v-if="hasConflict" class="text-caption text-warning q-mt-xs text-weight-medium">
            <q-icon name="warning" size="xs" /> Override tidak sesuai kalkulasi
          </div>
        </div>
      </div>

      <!-- Optional Override Select Slot -->
      <div v-if="$slots.override" class="q-mt-sm row justify-end">
        <div class="col-12 col-md-6">
          <slot name="override"></slot>
        </div>
      </div>

      <!-- Something Wrong Section -->
      <q-separator class="q-my-sm" />
      <SomethingWrong
        :is-wrong="isWrong"
        :alasan="alasan"
        :disabled="disabled"
        @update:is-wrong="$emit('update:isWrong', $event)"
        @update:alasan="$emit('update:alasan', $event)"
      />
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import SomethingWrong from './SomethingWrong.vue'
import { computed } from 'vue'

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
}>()

defineEmits<{
  (e: 'update:isWrong', val: boolean): void
  (e: 'update:alasan', val: string): void
}>()

const labelColor = computed(() => {
  if (props.isWrong || props.computedLabel === 'something wrong') return 'negative'
  if (!props.computedLabel) return 'grey-7'
  if (props.computedLabel.includes('Diatas')) return 'positive'
  if (props.computedLabel.includes('Sesuai') || props.computedLabel.includes('Lebih Tinggi')) return 'primary'
  return 'warning'
})
</script>

<style scoped>
.item-row-card {
  border-radius: 8px;
}
</style>
