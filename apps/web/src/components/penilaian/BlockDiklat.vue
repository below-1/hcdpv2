<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <BlockSectionHeader
      title="4. Diklat Kompetensi"
      subtitle="3 Jenis Diklat (Struktural, Fungsional, Teknis)"
      subtotal-label="Subtotal Diklat"
      :subtotal="subtotal"
    />

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.jenis" class="q-mb-md">
        <q-card flat bordered class="q-pa-sm" :class="{ 'bg-grey-9': isKosong(item.jenis) }">
          <div class="row items-center justify-between q-col-gutter-sm">
            <!-- Info -->
            <div class="col-12 col-md-5">
              <div class="text-subtitle2 text-weight-bold text-capitalize">Diklat {{ item.jenis }}</div>
              <div class="text-caption text-grey-5 q-mt-xs">
                Standar:
                <span v-if="isKosong(item.jenis)">
                  <q-badge color="grey-7">syarat kosong</q-badge>
                </span>
                <span v-else class="text-weight-medium text-white">{{ getStandarText(item.jenis) }}</span>
              </div>
              <div class="q-mt-xs">
                <span class="text-caption text-grey-5">Riwayat ASN:</span>
                <template v-if="getAsnDiklat(item.jenis).length > 0">
                  <q-chip
                    v-for="d in getAsnDiklat(item.jenis)"
                    :key="d"
                    dense
                    size="sm"
                    color="primary"
                    text-color="dark"
                    class="q-ml-xs text-weight-medium"
                  >{{ d }}</q-chip>
                </template>
                <span v-else class="text-caption text-grey-6 italic"> tidak ada data</span>
              </div>
            </div>

            <!-- Input Skala -->
            <div class="col-12 col-md-4">
              <div v-if="!isKosong(item.jenis)" class="q-gutter-xs">
                <div class="text-caption text-grey-5">Kesesuaian Diklat:</div>
                <q-btn-toggle
                  :model-value="item.skalaNilai as string"
                  @update:model-value="item.skalaNilai = $event as SkalaDiklat"
                  dense
                  unelevated
                  toggle-color="primary"
                  toggle-text-color="dark"
                  :disable="locked"
                  :options="skalaOptions"
                />
                <div class="text-caption text-grey-4 q-mt-xs deskripsi-text">
                  <span class="text-weight-medium text-grey-5">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
                </div>
              </div>
              <div v-else class="text-caption text-grey-6 italic">
                Standar kosong - tidak perlu dinilai
              </div>
            </div>

            <!-- Conversion Score & 3-Dots Action Menu -->
            <div class="col-12 col-md-3 row items-center justify-end no-wrap q-gutter-x-xs">
              <q-chip v-if="item.skalaNilai === 'something wrong'" dense size="xs" color="negative" text-color="white">
                Masalah
              </q-chip>

              <q-chip dense size="sm" outline color="primary" class="text-weight-bold">
                Konversi: {{ getPreview(item).nilaiKonversi }}
              </q-chip>

              <!-- 3-Dots Menu Button -->
              <q-btn v-if="!isKosong(item.jenis)" flat round dense icon="more_vert" color="grey-6">
                <q-tooltip>Catatan & Flag Masalah</q-tooltip>
                <q-menu anchor="bottom end" self="top end" class="q-pa-md" style="min-width: 260px;">
                  <div class="text-subtitle2 text-weight-bold q-mb-sm">Opsi Diklat</div>
                  <div class="q-mb-md">
                    <q-input
                      :model-value="item.catatan || ''"
                      @update:model-value="item.catatan = $event as string"
                      dense
                      outlined
                      label="Catatan diklat (opsional)"
                      :disable="locked"
                    />
                  </div>
                  <SomethingWrong
                    :is-wrong="item.skalaNilai === 'something wrong'"
                    :alasan="item.catatan ?? null"
                    :disabled="locked"
                    @update:is-wrong="onWrongToggle(item, $event)"
                    @update:alasan="item.catatan = $event"
                  />
                </q-menu>
              </q-btn>
            </div>
          </div>
        </q-card>
      </div>
    </q-card-section>

    <SubResultSection
      total-label="Total Skor Diklat"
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
import { computed, ref } from 'vue'
import type { SaveDiklat, StandarDTO, AsnSnapshotDTO } from '@hcdp/contract'
import type { JenisDiklat, SkalaDiklat } from '@hcdp/domain'
import { SKALA_DIKLAT, diklatRekomendasi } from '@hcdp/domain'
import { calcDiklatItemPreview, calcBlockSubtotal, calcSubResultDiklat } from '../../lib/preview'
import SomethingWrong from './SomethingWrong.vue'
import BlockSectionHeader from './BlockSectionHeader.vue'
import SubResultSection from './SubResultSection.vue'

const props = defineProps<{
  items: SaveDiklat[]
  snapshot: StandarDTO
  asnSnapshot: AsnSnapshotDTO
  locked?: boolean
}>()

const skalaOptions = SKALA_DIKLAT.filter(s => s !== 'something wrong').map(s => ({ label: s, value: s }))

const optionsKeterangan = ['Kurang', 'Baik', 'Sangat Baik']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Baik': diklatRekomendasi('Sangat Baik') || '',
  'Baik': diklatRekomendasi('Baik') || '',
  'Kurang': diklatRekomendasi('Kurang') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)

function getStandarObj(jenis: JenisDiklat) {
  return props.snapshot.diklats.find(d => d.jenis === jenis)
}

function getStandarText(jenis: JenisDiklat): string {
  const d = getStandarObj(jenis)
  if (!d) return ''
  if (d.modeKonten === 'daftar') {
    return d.daftar.length > 0 ? d.daftar.join(', ') : ''
  }
  return d.deskripsi || ''
}

function getAsnDiklat(jenis: JenisDiklat): string[] {
  switch (jenis) {
    case 'teknis': return props.asnSnapshot.diklatTeknis
    case 'manajerial': return props.asnSnapshot.diklatManajerial
    case 'fungsional': return props.asnSnapshot.diklatFungsional
  }
}

function isKosong(jenis: JenisDiklat): boolean {
  const d = getStandarObj(jenis)
  if (!d) return true
  if (d.modeKonten === 'daftar') {
    return d.daftar.length === 0
  }
  return !d.deskripsi || d.deskripsi.trim() === ''
}

function getPreview(item: SaveDiklat) {
  const empty = isKosong(item.jenis)
  return calcDiklatItemPreview(item.jenis, item.skalaNilai ?? null, empty)
}

const subtotal = computed(() => {
  const scores = props.items.map(item => getPreview(item).nilaiKonversi)
  return calcBlockSubtotal(scores)
})

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResultDiklat(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => diklatRekomendasi(activeAutoKeterangan.value))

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

function onWrongToggle(item: SaveDiklat, isWrong: boolean) {
  if (isWrong) {
    item.skalaNilai = 'something wrong'
  } else {
    item.skalaNilai = null
    item.catatan = null
  }
}
</script>

<style scoped>
.block-card {
  border-radius: 8px;
}
</style>
