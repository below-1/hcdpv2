<template>
  <q-card flat bordered class="assignment-list-card">
    <q-card-section class="q-pa-md border-bottom row items-center justify-between">
      <div class="text-subtitle1 text-weight-bold">Daftar Penugasan</div>
      <q-chip size="sm" dense color="primary" text-color="dark">
        {{ assignments.length }} ASN
      </q-chip>
    </q-card-section>

    <q-scroll-area style="height: calc(100vh - 250px); max-height: 600px;">
      <q-list separator>
        <q-item
          v-for="item in assignments"
          :key="item.id"
          clickable
          v-ripple
          :active="item.id === selectedId"
          active-class="bg-gold-900 text-gold-200"
          @click="$emit('select', item.id)"
        >
          <q-item-section avatar>
            <q-avatar color="primary" text-color="dark" size="md">
              {{ item.asn.nama.charAt(0).toUpperCase() }}
            </q-avatar>
          </q-item-section>

          <q-item-section>
            <q-item-label class="text-weight-bold">{{ item.asn.nama }}</q-item-label>
            <q-item-label caption class="ellipsis">NIP: {{ item.asn.nip }}</q-item-label>
            <q-item-label caption class="ellipsis">{{ item.asn.jabatanNama || 'Tanpa Jabatan' }}</q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="column items-end q-gutter-y-xs">
              <q-badge :color="statusColor(item.status)" class="text-caption">
                {{ item.status }}
              </q-badge>
              <div class="text-caption text-grey-5" style="font-size: 0.75rem;">
                {{ countProgres(item.progres) }}/5 Dimensi
              </div>
            </div>
          </q-item-section>
        </q-item>

        <q-item v-if="assignments.length === 0">
          <q-item-section class="text-center text-grey-6 q-pa-md">
            Tidak ada penugasan untuk sesi ini.
          </q-item-section>
        </q-item>
      </q-list>
    </q-scroll-area>
  </q-card>
</template>

<script setup lang="ts">
import type { PenugasanListItem, ProgresDimensi } from '@hcdp/contract'

defineProps<{
  assignments: PenugasanListItem[]
  selectedId: string | null
}>()

defineEmits<{
  (e: 'select', id: string): void
}>()

function countProgres(p: ProgresDimensi): number {
  return [p.bidang, p.manajerial, p['360'], p.diklat, p.syarat].filter(Boolean).length
}

function statusColor(status: string): string {
  switch (status) {
    case 'disubmit':
      return 'positive'
    case 'reopened':
      return 'warning'
    case 'draft':
    default:
      return 'grey-7'
  }
}
</script>

<style scoped>
.assignment-list-card {
  border-radius: 8px;
}
.border-bottom {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
