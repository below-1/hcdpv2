<template>
  <q-card flat bordered class="q-mb-lg block-card">
    <q-card-section class="q-pa-md bg-stone-900 text-white row items-center justify-between">
      <div>
        <div class="text-h6 text-weight-bold">5. Syarat Jabatan</div>
        <div class="text-caption text-grey-4">5 Persyaratan (Pangkat, Pendidikan, Bidang Ilmu, Pengalaman, Predikat SKP)</div>
      </div>
      <div class="text-right">
        <div class="text-caption text-grey-4">Subtotal Syarat</div>
        <div class="text-h6 text-weight-bold text-primary">{{ subtotal !== null ? subtotal : '-' }}</div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-md">
      <div v-for="item in items" :key="item.item" class="q-mb-md">
        <ItemRow
          :title="getItemTitle(item.item)"
          :standard-text="isKosong(item.item) ? 'no requirement' : getStandarText(item.item)"
          :subtitle="`Nilai ASN: ${getAsnValue(item.item)}`"
          :computed-label="getComputedLabel(item)"
          :nilai-konversi="getPreview(item).nilaiKonversi"
          :has-override="(item.item === 'pangkat' || item.item === 'jenjangPendidikan') && !!item.skalaNilai && item.skalaNilai !== 'something wrong'"
          :is-wrong="item.skalaNilai === 'something wrong'"
          :alasan="item.catatan ?? null"
          :disabled="locked"
          @update:is-wrong="onWrongToggle(item, $event)"
          @update:alasan="item.catatan = $event"
        >
          <template #input>
            <div v-if="!isKosong(item.item)">
              <!-- Manual inputs for pengalaman & bidangIlmu -->
              <div v-if="item.item === 'pengalaman' || item.item === 'bidangIlmu'" class="q-gutter-xs">
                <div class="text-caption text-grey-5">Penilaian Manual:</div>
                <q-btn-toggle
                  :model-value="item.skalaNilai as string"
                  @update:model-value="item.skalaNilai = $event as SkalaSyarat"
                  dense
                  unelevated
                  toggle-color="primary"
                  toggle-text-color="dark"
                  :disable="locked || item.skalaNilai === 'something wrong'"
                  :options="manualOptions"
                />
              </div>

              <!-- Auto calculation for pangkat, jenjangPendidikan, predikatSKP -->
              <div v-else class="q-gutter-xs">
                <div class="text-caption text-grey-5">Kalkulasi Auto:</div>
                <q-chip dense color="stone" text-color="white" class="text-weight-bold">
                  {{ getAutoLabel(item.item) || 'Beberapa data kosong' }}
                </q-chip>
              </div>

              <div class="text-caption text-grey-4 q-mt-xs deskripsi-text">
                <span class="text-weight-medium text-grey-5">Deskripsi:</span> {{ getPreview(item).deskripsi || '-' }}
              </div>
            </div>
            <div v-else class="text-caption text-grey-6 italic">
              Syarat kosong - tidak perlu dinilai
            </div>
          </template>

          <template #override v-if="!isKosong(item.item) && (item.item === 'pangkat' || item.item === 'jenjangPendidikan')">
            <div>
              <div class="text-caption text-grey-5 q-mb-xs text-weight-medium">Override Hasil Syarat:</div>
              <q-select
                :model-value="item.skalaNilai === 'something wrong' ? null : item.skalaNilai"
                @update:model-value="item.skalaNilai = $event as SkalaSyarat"
                dense
                outlined
                clearable
                emit-value
                map-options
                :disable="locked || item.skalaNilai === 'something wrong'"
                :options="rankOptions"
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
              <span class="text-caption text-grey-4 q-mr-xs">Total Skor Syarat:</span>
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
import type { SaveSyarat, StandarDTO, AsnSnapshotDTO } from '@hcdp/contract'
import type { ItemSyarat, SkalaSyarat, JalurPendidikan, JalurKlasikal, JalurNonKlasikal } from '@hcdp/domain'
import { SKALA_SYARAT_MANUAL, SKALA_SYARAT_RANK, JALUR_KLASIKAL, JALUR_NON_KLASIKAL, syaratRekomendasi } from '@hcdp/domain'
import { calcSyaratAutoLabel, calcSyaratItemPreview, calcBlockSubtotal, calcSubResultSyarat } from '../../lib/preview'
import ItemRow from './ItemRow.vue'

const props = defineProps<{
  items: SaveSyarat[]
  snapshot: StandarDTO
  asnSnapshot: AsnSnapshotDTO
  locked?: boolean
}>()

const manualOptions = SKALA_SYARAT_MANUAL.map(s => ({ label: s, value: s }))
const rankOptions = SKALA_SYARAT_RANK.map(s => ({ label: s, value: s }))

const isEditingSubResult = ref(false)
const isEditingJalur = ref(false)

const optionsKlasikal = JALUR_KLASIKAL
const optionsNonKlasikal = JALUR_NON_KLASIKAL

const optionsKeterangan = ['Tidak Sesuai', 'Kurang Sesuai', 'Cukup Sesuai', 'Sangat Sesuai']
const optionsRekomendasiMap: Record<string, string> = {
  'Sangat Sesuai': syaratRekomendasi('Sangat Sesuai') || '',
  'Cukup Sesuai': syaratRekomendasi('Cukup Sesuai') || '',
  'Kurang Sesuai': syaratRekomendasi('Kurang Sesuai') || '',
  'Tidak Sesuai': syaratRekomendasi('Tidak Sesuai') || ''
}

const customKeterangan = ref<string | null>(null)
const customRekomendasi = ref<string | null>(null)
const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

function getItemTitle(item: ItemSyarat): string {
  switch (item) {
    case 'pangkat': return 'Pangkat / Golongan Ruang'
    case 'jenjangPendidikan': return 'Jenjang Pendidikan'
    case 'bidangIlmu': return 'Bidang Ilmu Pendidikan'
    case 'pengalaman': return 'Pengalaman Kerja'
    case 'predikatSKP': return 'Predikat Performance / SKP'
  }
}

function getStandarText(item: ItemSyarat): string | null {
  const s = props.snapshot.syarats.find(x => x.item === item)
  return s ? s.nilai : null
}

function isKosong(item: ItemSyarat): boolean {
  const text = getStandarText(item)
  return !text || text.trim() === ''
}

function getAutoLabel(item: ItemSyarat): string | null {
  const syaratText = getStandarText(item)
  const asnData = {
    golonganRuang: props.asnSnapshot.golonganRuang ?? null,
    pendidikanTerakhir: props.asnSnapshot.pendidikanTerakhir ?? null,
    kategoriNilaiSKP: props.asnSnapshot.kategoriNilaiSKP ?? null
  }
  return calcSyaratAutoLabel(item, asnData, syaratText)
}

function getAsnValue(item: ItemSyarat): string {
  const a = props.asnSnapshot
  switch (item) {
    case 'pangkat': {
      const pangkat = a.pangkat ?? '-'
      const golongan = a.golonganRuang ?? '-'
      return `${pangkat} (${golongan})`
    }
    case 'jenjangPendidikan': return a.pendidikanTerakhir ?? '-'
    case 'bidangIlmu': return a.bidangKeilmuan ?? '-'
    case 'pengalaman': return a.pengalamanJabatan ?? '-'
    case 'predikatSKP': return a.kategoriNilaiSKP ?? '-'
  }
}

function getComputedLabel(item: SaveSyarat): string | null {
  if (item.skalaNilai === 'something wrong') return 'something wrong'
  if (item.skalaNilai) {
    return typeof item.skalaNilai === 'string'
      ? item.skalaNilai
      : ((item.skalaNilai as any).value ?? String(item.skalaNilai))
  }
  return getAutoLabel(item.item)
}

function getPreview(item: SaveSyarat) {
  const empty = isKosong(item.item)
  const effectiveSkala = item.skalaNilai ?? (getAutoLabel(item.item) as SkalaSyarat | null)
  return calcSyaratItemPreview(item.item, effectiveSkala, empty)
}

const subtotal = computed(() => {
  const scores = props.items.map(item => getPreview(item).nilaiKonversi)
  return calcBlockSubtotal(scores)
})

const scores = computed(() => props.items.map(item => getPreview(item).nilaiKonversi))

const autoSubResult = computed(() => calcSubResultSyarat(scores.value))

const totalSkorLevel = computed(() => autoSubResult.value.totalSkor)

const activeAutoKeterangan = computed(() => customKeterangan.value ?? autoSubResult.value.keterangan)

const autoRekomendasiFromKet = computed(() => syaratRekomendasi(activeAutoKeterangan.value))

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

function onWrongToggle(item: SaveSyarat, isWrong: boolean) {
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
