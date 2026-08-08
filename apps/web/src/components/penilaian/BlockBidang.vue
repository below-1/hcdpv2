<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <q-card-section class="q-pa-md bg-stone-900 text-white row items-center justify-between">
      <div>
        <div class="text-h6 text-weight-bold">1. Kompetensi Bidang</div>
        <div class="text-caption text-grey-4">8 Kompetensi Bidang (Skala: KURANG / CUKUP / BAIK / BAIK SEKALI)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-grey-4">Subtotal Bidang</div>
        <div class="text-h6 text-weight-bold text-primary">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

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
              <div class="text-caption text-grey-5 q-mb-xs">Nilai Penilai:</div>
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
              <div class="text-caption text-grey-4 q-mt-xs deskripsi-text">
                <span class="text-weight-medium text-grey-5">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
              </div>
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
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SaveKompetensi, StandarDTO, KompetensiDTO } from '@hcdp/contract'
import type { LevelBidang, LabelBidang } from '@hcdp/domain'
import { LEVEL_BIDANG_ORDER, LABEL_BIDANG } from '@hcdp/domain'
import { calcBidangItemPreview, calcBlockSubtotal } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const levelOptions = LEVEL_BIDANG_ORDER.map(l => ({ label: l, value: l }))
const labelOptions = LABEL_BIDANG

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
