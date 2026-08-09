<template>
  <q-card-section
    class="q-pa-md text-foreground row items-center justify-between"
    :class="tone === 'teal' ? 'bg-teal-10 text-white' : 'bg-card'"
  >
    <div>
      <div v-if="badge" class="row items-center q-gutter-x-sm">
        <q-badge color="teal-4" text-color="dark" class="text-weight-bold">{{ badge }}</q-badge>
        <div class="text-h6 text-weight-bold">{{ title }}</div>
      </div>
      <div v-else class="text-h6 text-weight-bold">{{ title }}</div>
      <div class="text-caption" :class="tone === 'teal' ? 'text-teal-2' : 'text-muted'">{{ subtitle }}</div>
    </div>
    <div class="text-right">
      <div class="text-caption" :class="tone === 'teal' ? 'text-teal-2' : 'text-muted'">{{ subtotalLabel }}</div>
      <div class="text-h6 text-weight-bold" :class="tone === 'teal' ? 'text-teal-3' : 'text-primary'">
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
  tone?: 'stone' | 'teal'
}>()
</script>
