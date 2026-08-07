<template>
  <q-card flat bordered class="q-mb-lg block-card border-360">
    <q-card-section class="q-pa-md bg-teal-10 text-white row items-center justify-between">
      <div>
        <div class="row items-center q-gutter-x-sm">
          <q-badge color="teal-4" text-color="dark" class="text-weight-bold">INSTRUMEN 360°</q-badge>
          <div class="text-h6 text-weight-bold">3. Penilaian Umpan Balik 360°</div>
        </div>
        <div class="text-caption text-teal-2 q-mt-xs">8 Indikator Evaluasi Rekan / Atasan / Bawahan (Skala Decimal 1.0 - 5.0)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-teal-2">Subtotal 360°</div>
        <div class="text-h6 text-weight-bold text-teal-3">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.kompetensiId" class="q-mb-md">
        <ItemRow
          :title="getKompetensiNama(item.kompetensiId)"
          :standard-text="getNilaiStandard(item.kompetensiId)?.toString() ?? null"
          :computed-label="getPreview(item).computedLabel"
          :nilai-konversi="getPreview(item).nilaiKonversi"
          :has-conflict="getPreview(item).hasConflict"
          :is-wrong="item.label === 'something wrong'"
          :alasan="item.alasan"
          :disabled="locked"
          @update:is-wrong="onWrongToggle(item, $event)"
          @update:alasan="item.alasan = $event"
        >
          <template #input>
            <div class="q-gutter-xs">
              <div class="row items-center justify-between">
                <span class="text-caption text-grey-5">Nilai 360°:</span>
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
            <div class="row items-center q-gutter-x-sm justify-end">
              <span class="text-caption text-grey-5">Override Label:</span>
              <q-select
                :model-value="item.label === 'something wrong' ? null : item.label"
                @update:model-value="item.label = $event"
                dense
                outlined
                clearable
                style="min-width: 180px;"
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
import type { LabelManajerial } from '@hcdp/domain'
import { LABEL_MANAJERIAL } from '@hcdp/domain'
import { calcManajerialItemPreview, calcBlockSubtotal } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const labelOptions = LABEL_MANAJERIAL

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

const subtotal = computed(() => {
  const scores = props.items.map(item => getPreview(item).nilaiKonversi)
  return calcBlockSubtotal(scores)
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
