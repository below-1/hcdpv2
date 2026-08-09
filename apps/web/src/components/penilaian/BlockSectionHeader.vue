<template>
  <q-card-section
    class="q-pa-md text-foreground bg-card block-section-header row items-center justify-between"
  >
    <div>
      <div v-if="badge" class="row items-center q-gutter-x-sm">
        <q-badge color="primary" text-color="dark" class="text-weight-bold">{{ badge }}</q-badge>
        <div class="text-h6 text-weight-bold">{{ title }}</div>
      </div>
      <div v-else class="text-h6 text-weight-bold">{{ title }}</div>
      <div class="text-caption text-muted">{{ subtitle }}</div>
    </div>
    <div class="text-right">
      <div class="text-caption text-muted">{{ subtotalLabel }}</div>
      <div class="text-h6 text-weight-bold text-primary">
        {{ subtotal !== null ? subtotal : '-' }}
      </div>
    </div>
  </q-card-section>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  subtotalLabel: string
  subtotal: number | null
  badge?: string
}>()
</script>
