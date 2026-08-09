<template>
  <q-page class="q-pa-md">
    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <div v-else-if="error" class="text-center q-pa-xl">
      <q-banner class="bg-negative text-white rounded-borders">
        {{ error }}
        <template #action>
          <q-btn flat color="white" label="Coba Lagi" @click="loadData" />
        </template>
      </q-banner>
    </div>

    <template v-else-if="sesi">
      <!-- Header -->
      <div class="row items-center justify-between q-mb-md">
        <div class="row items-center">
          <q-btn flat round icon="arrow_back" to="/sesi" class="q-mr-sm" />
          <div>
            <div class="text-h5 row items-center">
              <span>Daftar Penilaian</span>
              <q-badge :color="statusColor(sesi.status)" class="q-ml-sm">
                {{ statusLabel(sesi.status) }}
              </q-badge>
            </div>
            <div class="text-caption text-grey-8">{{ sesi.nama }} — Periode: {{ sesi.periode || '-' }}</div>
          </div>
        </div>
        <q-chip dense size="sm" color="primary" text-color="dark">
          {{ assessable.length }} ASN belum dinilai
        </q-chip>
      </div>

      <div class="q-gutter-y-md">
        <!-- Assessable -->
        <div v-if="assessable.length > 0">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Belum Dinilai</div>
          <q-card v-for="item in assessable" :key="item.id" flat bordered class="q-mb-sm">
            <q-card-section class="q-pa-md row items-center justify-between q-col-gutter-sm">
              <div class="row items-center col-12 col-md-8 q-gutter-x-md">
                <q-avatar color="primary" text-color="dark" size="lg">
                  {{ item.asn.nama.charAt(0).toUpperCase() }}
                </q-avatar>
                <div>
                  <div class="text-subtitle1 text-weight-bold">{{ item.asn.nama }}</div>
                  <div class="text-caption text-grey-6">NIP: {{ item.asn.nip }}</div>
                  <div class="text-caption text-grey-6">{{ item.asn.jabatanNama || 'Tanpa Jabatan' }}</div>
                </div>
              </div>

              <div class="col-12 col-md-4 row items-center justify-end q-gutter-x-sm">
                <div class="text-right">
                  <q-badge :color="isReopened(item) ? 'warning' : 'grey-7'" class="text-caption">
                    {{ isReopened(item) ? 'Dibuka Kembali' : 'Belum Dinilai' }}
                  </q-badge>
                  <div class="text-caption text-grey-5" style="font-size: 0.75rem;">
                    {{ countProgres(item.progres) }}/6 Dimensi
                  </div>
                </div>
                <q-btn
                  :color="countProgres(item.progres) > 0 ? 'warning' : 'primary'"
                  :text-color="countProgres(item.progres) > 0 ? 'dark' : 'dark'"
                  unelevated
                  :icon="countProgres(item.progres) > 0 ? 'edit' : 'play_arrow'"
                  :label="countProgres(item.progres) > 0 ? 'Lanjutkan' : 'Mulai Menilai'"
                  :to="`/sesi/${sesi.id}/nilai/${item.id}`"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Submitted -->
        <div v-if="submitted.length > 0">
          <div class="text-subtitle1 text-weight-bold q-mb-sm">Selesai Dinilai</div>
          <q-card v-for="item in submitted" :key="item.id" flat bordered class="q-mb-sm bg-card-muted">
            <q-card-section class="q-pa-md row items-center justify-between q-col-gutter-sm">
              <div class="row items-center col-12 col-md-8 q-gutter-x-md">
                <q-avatar color="positive" text-color="dark" size="lg">
                  {{ item.asn.nama.charAt(0).toUpperCase() }}
                </q-avatar>
                <div>
                  <div class="text-subtitle1 text-weight-bold">{{ item.asn.nama }}</div>
                  <div class="text-caption text-grey-6">NIP: {{ item.asn.nip }}</div>
                  <div class="text-caption text-grey-6">{{ item.asn.jabatanNama || 'Tanpa Jabatan' }}</div>
                </div>
              </div>
              <div class="col-12 col-md-4 row items-center justify-end q-gutter-x-sm">
                <q-badge color="positive" class="text-caption">Disubmit</q-badge>
                <q-btn
                  outline
                  color="positive"
                  icon="visibility"
                  label="Lihat"
                  unelevated
                  :to="`/sesi/${sesi.id}/nilai/${item.id}`"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Empty -->
        <div v-if="penugasanList.length === 0" class="text-center text-grey-6 q-pa-xl">
          <q-icon name="person_search" size="4rem" />
          <div class="text-h6 q-mt-md">Tidak ada penugasan untuk sesi ini</div>
        </div>
      </div>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api/client'
import type { SesiDTO, PenugasanListItem, ProgresDimensi } from '@hcdp/contract'

const route = useRoute()
const sesiId = computed(() => route.params.id as string)

const loading = ref(true)
const error = ref<string | null>(null)
const sesi = ref<SesiDTO | null>(null)
const penugasanList = ref<PenugasanListItem[]>([])

const assessable = computed(() => penugasanList.value.filter((p) => p.status !== 'disubmit'))
const submitted = computed(() => penugasanList.value.filter((p) => p.status === 'disubmit'))

function countProgres(p: ProgresDimensi): number {
  return [p.bidang, p.manajerial, p['360'], p.diklat, p.syarat, p.potensi].filter(Boolean).length
}

function isReopened(item: PenugasanListItem): boolean {
  return item.status === 'belum' && item.inputLocked
}

function statusColor(status: string): string {
  switch (status) {
    case 'draft': return 'grey'
    case 'aktif': return 'positive'
    case 'menunggu_finalisasi': return 'warning'
    case 'selesai': return 'blue'
    default: return 'grey'
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case 'draft': return 'Draft'
    case 'aktif': return 'Aktif'
    case 'menunggu_finalisasi': return 'Menunggu Finalisasi'
    case 'selesai': return 'Selesai'
    default: return status
  }
}

async function loadData() {
  if (!sesiId.value) return
  loading.value = true
  error.value = null
  try {
    const res = await api.sesi.detail(sesiId.value, 'penilai')
    sesi.value = res.sesi
    penugasanList.value = res.penugasan
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Gagal memuat daftar penugasan'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
</style>
