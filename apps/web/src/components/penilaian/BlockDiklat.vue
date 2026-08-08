<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <q-card-section class="q-pa-md bg-stone-900 text-white row items-center justify-between">
      <div>
        <div class="text-h6 text-weight-bold">4. Diklat Kompetensi</div>
        <div class="text-caption text-grey-4">3 Jenis Diklat (Struktural, Fungsional, Teknis)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-grey-4">Subtotal Diklat</div>
        <div class="text-h6 text-weight-bold text-primary">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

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
              <span class="text-caption text-grey-4 q-mr-xs">Total Skor Diklat:</span>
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
import { computed, ref } from 'vue'
import type { SaveDiklat, StandarDTO, AsnSnapshotDTO } from '@hcdp/contract'
import type { JenisDiklat, SkalaDiklat, JalurPendidikan, JalurKlasikal, JalurNonKlasikal } from '@hcdp/domain'
import { SKALA_DIKLAT, JALUR_KLASIKAL, JALUR_NON_KLASIKAL, diklatRekomendasi } from '@hcdp/domain'
import { calcDiklatItemPreview, calcBlockSubtotal, calcSubResultDiklat } from '../../lib/preview'
import SomethingWrong from './SomethingWrong.vue'

const props = defineProps<{
  items: SaveDiklat[]
  snapshot: StandarDTO
  asnSnapshot: AsnSnapshotDTO
  locked?: boolean
}>()

const skalaOptions = SKALA_DIKLAT.filter(s => s !== 'something wrong').map(s => ({ label: s, value: s }))

const isEditingSubResult = ref(false)
const isEditingJalur = ref(false)

const optionsKlasikal = JALUR_KLASIKAL
const optionsNonKlasikal = JALUR_NON_KLASIKAL

const optionsKeterangan = ['Kurang', 'Baik', 'Sangat Baik']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Baik': diklatRekomendasi('Sangat Baik') || '',
  'Baik': diklatRekomendasi('Baik') || '',
  'Kurang': diklatRekomendasi('Kurang') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)
const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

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
