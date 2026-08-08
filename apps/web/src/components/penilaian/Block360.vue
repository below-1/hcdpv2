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
          :has-override="item.label !== null && item.label !== 'something wrong'"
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

    <!-- Sub Result Section (Priority 1 & Priority 2 Focus) -->
    <q-separator class="q-my-md" />

    <div class="q-pa-md q-gutter-y-md">
      <!-- Group 1: Hasil & Evaluasi Dimensi (Priority 1) -->
      <q-card flat bordered class="bg-stone-900 text-white rounded-borders q-pa-md result-box-primary">
        <div class="row items-center justify-between q-mb-md wrap">
          <div class="row items-center q-gutter-x-sm">
            <q-icon name="stars" color="primary" size="24px" />
            <span class="text-h6 text-weight-bold text-primary">A. Hasil & Evaluasi Dimensi</span>
          </div>
          <div class="row items-center q-gutter-x-sm wrap">
            <q-btn
              v-if="!isEditingSubResult && !locked"
              outline
              dense
              no-caps
              icon="edit"
              color="primary"
              label="Ubah / Override"
              @click="isEditingSubResult = true"
              class="q-mr-xs"
            />
            <q-btn
              v-else-if="isEditingSubResult"
              color="primary"
              text-color="dark"
              dense
              no-caps
              icon="check"
              label="Selesai Edit"
              @click="isEditingSubResult = false"
              class="q-mr-xs"
              unelevated
            />
            <q-btn
              v-if="isKeteranganOverridden || isRekomendasiOverridden"
              flat
              dense
              no-caps
              icon="autorenew"
              color="warning"
              label="Reset ke Otomatis"
              @click="resetAllSubResult"
              class="q-mr-xs"
            />
            <div class="text-right bg-stone-800 q-px-md q-py-xs rounded-borders">
              <span class="text-caption text-grey-4 q-mr-xs">Total Skor Level:</span>
              <span class="text-h6 text-weight-bold text-primary">{{ totalSkorLevel !== null ? totalSkorLevel : '-' }}</span>
            </div>
          </div>
        </div>

        <!-- Display Mode: Visually Distinct Callout Blocks -->
        <div v-if="!isEditingSubResult" class="q-gutter-y-md">
          <div class="callout-block q-pa-md bg-stone-800 rounded-borders border-left-primary">
            <div class="row items-center justify-between q-mb-xs">
              <span class="text-caption text-grey-4 text-weight-bold uppercase tracking-wide">Keterangan Dimensi</span>
              <q-chip v-if="isKeteranganOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Manual Override</q-chip>
              <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
            </div>
            <div class="text-h6 text-weight-bold text-primary">
              {{ effectiveKeterangan || 'Belum ada penilaian' }}
            </div>
          </div>

          <div class="callout-block q-pa-md bg-stone-800 rounded-borders border-left-primary">
            <div class="row items-center justify-between q-mb-xs">
              <span class="text-caption text-grey-4 text-weight-bold uppercase tracking-wide">Rekomendasi Dimensi</span>
              <q-chip v-if="isRekomendasiOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Manual Override</q-chip>
              <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
            </div>
            <div class="text-body1 text-grey-2 style-rekomendasi-text">
              {{ effectiveRekomendasi || 'Belum ada rekomendasi' }}
            </div>
          </div>
        </div>

        <!-- Edit Mode: Inline Form Controls -->
        <div v-else class="row q-col-gutter-md">
          <div class="col-12 col-md-5">
            <div class="row items-center justify-between q-mb-xs">
              <span class="text-caption text-grey-3 text-weight-medium">Keterangan Dimensi:</span>
              <q-chip v-if="isKeteranganOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Override</q-chip>
              <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
            </div>
            <q-select
              :model-value="effectiveKeterangan"
              @update:model-value="onKeteranganSelect"
              dense
              outlined
              dark
              :disable="locked"
              :options="optionsKeterangan"
              placeholder="Pilih Keterangan..."
            >
              <template #append v-if="isKeteranganOverridden">
                <q-btn flat round dense icon="autorenew" color="warning" @click="resetKeterangan">
                  <q-tooltip>Reset Keterangan ke Otomatis</q-tooltip>
                </q-btn>
              </template>
            </q-select>
          </div>

          <div class="col-12 col-md-7">
            <div class="row items-center justify-between q-mb-xs">
              <span class="text-caption text-grey-3 text-weight-medium">Rekomendasi Dimensi:</span>
              <q-chip v-if="isRekomendasiOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Override</q-chip>
              <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
            </div>
            <div class="q-gutter-y-xs">
              <q-select
                :model-value="selectedRekomendasiCategory"
                @update:model-value="onRekomendasiCategorySelect"
                dense
                outlined
                dark
                :disable="locked"
                :options="optionsKeterangan"
                label="Pilih Template Rekomendasi..."
                class="q-mb-xs"
              />
              <q-input
                :model-value="effectiveRekomendasi"
                @update:model-value="onRekomendasiInput"
                type="textarea"
                autogrow
                dense
                outlined
                dark
                :disable="locked"
                placeholder="Rekomendasi terisi otomatis..."
              >
                <template #append v-if="isRekomendasiOverridden">
                  <q-btn flat round dense icon="autorenew" color="warning" @click="resetRekomendasi">
                    <q-tooltip>Reset Rekomendasi ke Otomatis</q-tooltip>
                  </q-btn>
                </template>
              </q-input>
            </div>
          </div>
        </div>
      </q-card>

      <!-- Group 2: Jalur Pengembangan (Priority 2) -->
      <q-card flat bordered class="bg-stone-900 text-white rounded-borders q-pa-md result-box-secondary">
        <div class="row items-center justify-between q-mb-md wrap">
          <div class="row items-center q-gutter-x-sm">
            <q-icon name="school" color="primary" size="22px" />
            <span class="text-subtitle1 text-weight-bold text-primary">B. Jalur Pengembangan</span>
          </div>
          <div>
            <q-btn
              v-if="!isEditingJalur && !locked"
              outline
              dense
              no-caps
              icon="edit"
              color="primary"
              label="Ubah"
              @click="isEditingJalur = true"
            />
            <q-btn
              v-else-if="isEditingJalur"
              color="primary"
              text-color="dark"
              dense
              no-caps
              icon="check"
              label="Selesai Edit"
              @click="isEditingJalur = false"
              unelevated
            />
          </div>
        </div>

        <!-- Display Mode: 3 Equal Columns -->
        <div v-if="!isEditingJalur" class="row q-col-gutter-md">
          <div class="col-12 col-md-4">
            <div class="callout-block q-pa-md bg-stone-800 rounded-borders border-left-primary full-height">
              <div class="text-caption text-grey-4 text-weight-bold uppercase tracking-wide q-mb-xs">Jalur Pendidikan</div>
              <div v-if="jalurPendidikan">
                <q-chip color="primary" text-color="dark" dense icon="school">{{ jalurPendidikan }}</q-chip>
              </div>
              <div v-else class="text-body2 text-grey-5 italic">- Belum dipilih</div>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="callout-block q-pa-md bg-stone-800 rounded-borders border-left-primary full-height">
              <div class="text-caption text-grey-4 text-weight-bold uppercase tracking-wide q-mb-sm">Pelatihan Klasikal</div>
              <ul v-if="jalurKlasikal.length > 0" class="q-pl-md q-my-none text-body2 text-grey-2 q-gutter-y-xs">
                <li v-for="item in jalurKlasikal" :key="item" class="text-weight-medium">
                  {{ item }}
                </li>
              </ul>
              <div v-else class="text-body2 text-grey-5 italic">- Belum dipilih</div>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="callout-block q-pa-md bg-stone-800 rounded-borders border-left-primary full-height">
              <div class="text-caption text-grey-4 text-weight-bold uppercase tracking-wide q-mb-sm">Pelatihan Non Klasikal</div>
              <ul v-if="jalurNonKlasikal.length > 0" class="q-pl-md q-my-none text-body2 text-grey-2 q-gutter-y-xs">
                <li v-for="item in jalurNonKlasikal" :key="item" class="text-weight-medium">
                  {{ item }}
                </li>
              </ul>
              <div v-else class="text-body2 text-grey-5 italic">- Belum dipilih</div>
            </div>
          </div>
        </div>

        <!-- Inline Edit Mode: 3 Equal Columns -->
        <div v-else class="row q-col-gutter-md">
          <div class="col-12 col-md-4">
            <div class="text-caption text-grey-3 q-mb-xs text-weight-medium">Jalur Pendidikan:</div>
            <q-select
              v-model="jalurPendidikan"
              dense
              outlined
              dark
              clearable
              :disable="locked"
              :options="['Tugas Belajar']"
              placeholder="Pilih Jalur Pendidikan..."
            />
          </div>
          <div class="col-12 col-md-4">
            <div class="text-caption text-grey-3 q-mb-xs text-weight-medium">Pelatihan Klasikal (Multiple):</div>
            <q-select
              v-model="jalurKlasikal"
              multiple
              use-chips
              dense
              outlined
              dark
              :disable="locked"
              :options="optionsKlasikal"
              placeholder="Pilih klasikal..."
            />
          </div>
          <div class="col-12 col-md-4">
            <div class="text-caption text-grey-3 q-mb-xs text-weight-medium">Pelatihan Non Klasikal (Multiple):</div>
            <q-select
              v-model="jalurNonKlasikal"
              multiple
              use-chips
              dense
              outlined
              dark
              :disable="locked"
              :options="optionsNonKlasikal"
              placeholder="Pilih non klasikal..."
            />
          </div>
        </div>
      </q-card>
    </div>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SaveKompetensi, StandarDTO, KompetensiDTO } from '@hcdp/contract'
import type { Label360, JalurPendidikan, JalurKlasikal, JalurNonKlasikal } from '@hcdp/domain'
import { LABEL_360, JALUR_KLASIKAL, JALUR_NON_KLASIKAL, sub360Rekomendasi } from '@hcdp/domain'
import { calc360ItemPreview, calcBlockSubtotal, calcSubResult360 } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveKompetensi[]
  snapshot: StandarDTO
  kompetensiList: KompetensiDTO[]
  locked?: boolean
}>()

const isEditingSubResult = ref(false)
const isEditingJalur = ref(false)

const labelOptions = LABEL_360
const optionsKlasikal = JALUR_KLASIKAL
const optionsNonKlasikal = JALUR_NON_KLASIKAL

const optionsKeterangan = ['Kurang', 'Cukup', 'Baik', 'Sangat Baik']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Baik': sub360Rekomendasi('Sangat Baik') || '',
  'Baik': sub360Rekomendasi('Baik') || '',
  'Cukup': sub360Rekomendasi('Cukup') || '',
  'Kurang': sub360Rekomendasi('Kurang') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)
const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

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
  const labelVal = item.label as Label360 | 'something wrong' | null
  return calc360ItemPreview(skorVal, std, labelVal)
}

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResult360(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => sub360Rekomendasi(activeAutoKeterangan.value))

const selectedRekomendasiCategory = computed(() => {
  const currentText = customRekomendasi.value ?? autoRekomendasiFromKet.value
  for (const [catKey, text] of Object.entries(optionsRekomendasiMap)) {
    if (text === currentText) return catKey
  }
  return null
})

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

const subtotal = computed(() => {
  return calcBlockSubtotal(scores.value)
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
.border-left-primary {
  border-left: 4px solid var(--q-primary, #f59e0b);
}
.style-rekomendasi-text {
  line-height: 1.6;
  white-space: pre-wrap;
}
.uppercase {
  text-transform: uppercase;
}
.tracking-wide {
  letter-spacing: 0.05em;
}
</style>

