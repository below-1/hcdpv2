<template>
  <q-separator class="q-my-md" />

  <div class="q-pa-md q-gutter-y-md">
    <!-- Group 1: Hasil & Evaluasi Dimensi (Priority 1) -->
    <q-card flat bordered class="bg-card text-foreground rounded-borders q-pa-md result-box-primary">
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
            @click="emit('reset-all')"
            class="q-mr-xs"
          />
          <div class="text-right bg-card-muted q-px-md q-py-xs rounded-borders">
            <span class="text-caption text-muted q-mr-xs">{{ totalLabel }}:</span>
            <span class="text-h6 text-weight-bold text-primary">{{ totalSkor !== null ? totalSkor : '-' }}</span>
          </div>
        </div>
      </div>

      <!-- Display Mode: Visually Distinct Callout Blocks -->
      <div v-if="!isEditingSubResult" class="q-gutter-y-md">
        <div class="callout-block q-pa-md bg-card-muted rounded-borders border-left-primary">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-muted text-weight-bold uppercase tracking-wide">Keterangan Dimensi</span>
            <q-chip v-if="isKeteranganOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Manual Override</q-chip>
            <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
          </div>
          <div class="text-h6 text-weight-bold text-primary">
            {{ keterangan || 'Belum ada penilaian' }}
          </div>
        </div>

        <div class="callout-block q-pa-md bg-card-muted rounded-borders border-left-primary">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-muted text-weight-bold uppercase tracking-wide">Rekomendasi Dimensi</span>
            <q-chip v-if="isRekomendasiOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Manual Override</q-chip>
            <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
          </div>
          <div class="text-body1 text-foreground style-rekomendasi-text">
            {{ rekomendasi || 'Belum ada rekomendasi' }}
          </div>
        </div>
      </div>

      <!-- Edit Mode: Inline Form Controls -->
      <div v-else class="row q-col-gutter-md">
        <div class="col-12 col-md-5">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-muted text-weight-medium">Keterangan Dimensi:</span>
            <q-chip v-if="isKeteranganOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Override</q-chip>
            <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
          </div>
          <q-select
            :model-value="keterangan"
            @update:model-value="emit('update:keterangan', $event)"
            dense
            outlined
            dark
            :disable="locked"
            :options="optionsKeterangan"
            placeholder="Pilih Keterangan..."
          >
            <template #append v-if="isKeteranganOverridden">
              <q-btn flat round dense icon="autorenew" color="warning" @click="emit('reset-keterangan')">
                <q-tooltip>Reset Keterangan ke Otomatis</q-tooltip>
              </q-btn>
            </template>
          </q-select>
        </div>

        <div class="col-12 col-md-7">
          <div class="row items-center justify-between q-mb-xs">
            <span class="text-caption text-muted text-weight-medium">Rekomendasi Dimensi:</span>
            <q-chip v-if="isRekomendasiOverridden" color="warning" text-color="dark" dense size="sm" icon="edit">Override</q-chip>
            <q-chip v-else color="positive" text-color="white" dense size="sm" icon="auto_awesome">Otomatis</q-chip>
          </div>
          <div class="q-gutter-y-xs">
            <q-select
              :model-value="selectedRekomendasiCategory"
              @update:model-value="emit('update:rekomendasi-category', $event)"
              dense
              outlined
              dark
              :disable="locked"
              :options="optionsKeterangan"
              label="Pilih Template Rekomendasi..."
              class="q-mb-xs"
            />
            <q-input
              :model-value="rekomendasi"
              @update:model-value="emit('update:rekomendasi', $event)"
              type="textarea"
              autogrow
              dense
              outlined
              dark
              :disable="locked"
              placeholder="Rekomendasi terisi otomatis..."
            >
              <template #append v-if="isRekomendasiOverridden">
                <q-btn flat round dense icon="autorenew" color="warning" @click="emit('reset-rekomendasi')">
                  <q-tooltip>Reset Rekomendasi ke Otomatis</q-tooltip>
                </q-btn>
              </template>
            </q-input>
          </div>
        </div>
      </div>
    </q-card>

    <!-- Group 2: Jalur Pengembangan (Priority 2) -->
    <q-card flat bordered class="bg-card text-foreground rounded-borders q-pa-md result-box-secondary">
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
          <div class="callout-block q-pa-md bg-card-muted rounded-borders border-left-primary full-height">
            <div class="text-caption text-muted text-weight-bold uppercase tracking-wide q-mb-xs">Jalur Pendidikan</div>
            <div v-if="jalurPendidikan">
              <q-chip color="primary" text-color="dark" dense icon="school">{{ jalurPendidikan }}</q-chip>
            </div>
            <div v-else class="text-body2 text-subtle italic">- Belum dipilih</div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="callout-block q-pa-md bg-card-muted rounded-borders border-left-primary full-height">
            <div class="text-caption text-muted text-weight-bold uppercase tracking-wide q-mb-sm">Pelatihan Klasikal</div>
            <ul v-if="jalurKlasikal.length > 0" class="q-pl-md q-my-none text-body2 text-foreground q-gutter-y-xs">
              <li v-for="item in jalurKlasikal" :key="item" class="text-weight-medium">
                {{ item }}
              </li>
            </ul>
            <div v-else class="text-body2 text-subtle italic">- Belum dipilih</div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="callout-block q-pa-md bg-card-muted rounded-borders border-left-primary full-height">
            <div class="text-caption text-muted text-weight-bold uppercase tracking-wide q-mb-sm">Pelatihan Non Klasikal</div>
            <ul v-if="jalurNonKlasikal.length > 0" class="q-pl-md q-my-none text-body2 text-foreground q-gutter-y-xs">
              <li v-for="item in jalurNonKlasikal" :key="item" class="text-weight-medium">
                {{ item }}
              </li>
            </ul>
            <div v-else class="text-body2 text-subtle italic">- Belum dipilih</div>
          </div>
        </div>
      </div>

      <!-- Inline Edit Mode: 3 Equal Columns -->
      <div v-else class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="text-caption text-muted q-mb-xs text-weight-medium">Jalur Pendidikan:</div>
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
          <div class="text-caption text-muted q-mb-xs text-weight-medium">Pelatihan Klasikal (Multiple):</div>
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
          <div class="text-caption text-muted q-mb-xs text-weight-medium">Pelatihan Non Klasikal (Multiple):</div>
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
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { JalurPendidikan, JalurKlasikal, JalurNonKlasikal } from '@hcdp/domain'
import { JALUR_KLASIKAL, JALUR_NON_KLASIKAL } from '@hcdp/domain'

const props = defineProps<{
  totalLabel: string
  totalSkor: number | null
  keterangan: string
  rekomendasi: string
  isKeteranganOverridden: boolean
  isRekomendasiOverridden: boolean
  optionsKeterangan: string[]
  optionsRekomendasiMap: Record<string, string>
  locked?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:keterangan', val: string | null): void
  (e: 'update:rekomendasi', val: string | number | null): void
  (e: 'update:rekomendasi-category', catKey: string | null): void
  (e: 'reset-keterangan'): void
  (e: 'reset-rekomendasi'): void
  (e: 'reset-all'): void
}>()

const isEditingSubResult = ref(false)
const isEditingJalur = ref(false)

const optionsKlasikal = JALUR_KLASIKAL
const optionsNonKlasikal = JALUR_NON_KLASIKAL

const jalurPendidikan = ref<JalurPendidikan | null>(null)
const jalurKlasikal = ref<JalurKlasikal[]>([])
const jalurNonKlasikal = ref<JalurNonKlasikal[]>([])

const selectedRekomendasiCategory = computed(() => {
  for (const [catKey, text] of Object.entries(props.optionsRekomendasiMap)) {
    if (text === props.rekomendasi) return catKey
  }
  return null
})
</script>

<style scoped>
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
