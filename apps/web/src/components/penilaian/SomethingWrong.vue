<template>
  <div class="something-wrong-container q-mt-xs">
    <div class="row items-center q-gutter-x-sm">
      <q-checkbox
        :model-value="isWrong"
        @update:model-value="onToggle"
        label="Something wrong"
        color="negative"
        dense
        :disable="disabled"
      />
    </div>
    <div v-if="isWrong" class="q-mt-sm">
      <q-input
        :model-value="alasan || ''"
        @update:model-value="$emit('update:alasan', $event as string)"
        label="Alasan (wajib diisi)"
        dense
        outlined
        color="negative"
        :rules="[val => !!val || 'Alasan wajib diisi jika ada masalah']"
        :disable="disabled"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  isWrong: boolean
  alasan?: string | null | undefined
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:isWrong', val: boolean): void
  (e: 'update:alasan', val: string): void
}>()

function onToggle(val: boolean) {
  emit('update:isWrong', val)
  if (!val) {
    emit('update:alasan', '')
  }
}
</script>

<style scoped>
.something-wrong-container {
  font-size: 0.85rem;
}
</style>
