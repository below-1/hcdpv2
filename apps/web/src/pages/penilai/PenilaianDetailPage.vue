<template>
  <q-page class="q-pa-md">
    <div v-if="loadingAssignments || loadingContext" class="q-gutter-md">
      <q-skeleton type="rect" height="60px" />
      <q-skeleton type="rect" height="50px" />
      <q-skeleton type="rect" height="300px" />
    </div>

    <div v-else-if="errorMsg" class="q-pa-md">
      <q-banner class="bg-negative text-white rounded-borders">
        {{ errorMsg }}
        <template #action>
          <q-btn flat color="white" label="Coba Lagi" @click="loadData" />
        </template>
      </q-banner>
    </div>

    <div v-else-if="!context" class="text-center text-muted q-pa-xl">
      <q-icon name="person_search" size="4rem" />
      <div class="text-h6 q-mt-md">Penugasan tidak ditemukan</div>
      <q-btn color="primary" label="Kembali ke Daftar" :to="`/sesi/${sesiId}/nilai`" class="q-mt-sm" unelevated />
    </div>

    <div v-else class="form-content">
      <!-- Sticky Top Header Bar -->
      <PenilaianHeaderBar
        :sesi-id="sesiId"
        :asn="context.asn"
        :penugasan-status="penugasanStatus"
        :overall-total="overallTotal"
        :nav-index="navIndex"
        :assessable-ids-length="assessableIds.length"
        :is-dirty="isDirty"
        :saving="saving"
        :submitting="submitting"
        @go-nav="goNav"
        @save-draft="saveDraft"
        @confirm-submit="confirmSubmit"
      />

      <!-- Warning Banner for Mismatch -->
      <q-banner v-if="mismatchWarning" class="bg-warning text-dark q-mb-md rounded-borders">
        <template #avatar><q-icon name="warning" color="dark" /></template>
        {{ mismatchWarning }}
      </q-banner>

      <!-- Reopen Notice -->
      <q-banner v-if="context.inputLocked" class="bg-card text-primary q-mb-md rounded-borders">
        <template #avatar><q-icon name="lock" color="primary" /></template>
        Penugasan dibuka kembali oleh Admin. Nilai skor dikunci, Anda hanya dapat mengubah override label jika diperlukan.
      </q-banner>

      <!-- Read-only Notice -->
      <q-banner v-else-if="readOnly" class="bg-positive text-white q-mb-md rounded-borders">
        <template #avatar><q-icon name="lock" color="white" /></template>
        Penilaian ini telah disubmit. Tampilan hanya-baca — hasil tidak dapat diubah kecuali dibuka kembali oleh Admin.
      </q-banner>

      <!-- Navigation Tabs -->
      <q-card flat bordered class="q-mb-md tabs-card">
        <q-tabs
          v-model="activeTab"
          dense
          class="text-muted bg-card"
          active-color="primary"
          indicator-color="primary"
          align="justify"
          narrow-indicator
        >
          <q-tab name="bidang" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">1. Bidang</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotalBidang !== null ? subtotalBidang : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="manajerial" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">2. Manajerial</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotalManajerial !== null ? subtotalManajerial : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="360" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">3. 360°</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotal360 !== null ? subtotal360 : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="diklat" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">4. Diklat</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotalDiklat !== null ? subtotalDiklat : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="syarat" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">5. Syarat</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotalSyarat !== null ? subtotalSyarat : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="potensi" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">6. Potensi</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ subtotalPotensi !== null ? subtotalPotensi : '-' }}
              </q-badge>
            </div>
          </q-tab>

          <q-tab name="agregasi" no-caps>
            <div class="row items-center q-gutter-x-xs">
              <span class="text-weight-bold">7. Agregasi</span>
              <q-badge color="primary" text-color="dark" dense class="text-weight-bold q-ml-xs">
                {{ context?.agregasi?.final !== null ? fmtMax3(context.agregasi?.final) : 'Belum Complete' }}
              </q-badge>
            </div>
          </q-tab>
        </q-tabs>
      </q-card>

      <!-- Tab Content Panels -->
      <q-tab-panels v-model="activeTab" animated class="bg-transparent">
        <!-- Tab 1: Bidang -->
        <q-tab-panel name="bidang" class="q-pa-none">
          <BlockBidang
            :items="bidangItems"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="locked"
          />
          <div class="row items-center justify-end q-mt-md">
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lanjut ke Manajerial" @click="activeTab = 'manajerial'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 2: Manajerial -->
        <q-tab-panel name="manajerial" class="q-pa-none">
          <BlockManajerial
            :items="manajerialItems"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="locked"
          />
          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Bidang)" @click="activeTab = 'bidang'" />
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lanjut ke 360°" @click="activeTab = '360'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 3: 360 -->
        <q-tab-panel name="360" class="q-pa-none">
          <Block360
            :items="items360"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="locked"
          />
          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Manajerial)" @click="activeTab = 'manajerial'" />
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lanjut ke Diklat" @click="activeTab = 'diklat'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 4: Diklat -->
        <q-tab-panel name="diklat" class="q-pa-none">
          <BlockDiklat
            :items="draft.diklat"
            :snapshot="context.snapshot"
            :asn-snapshot="context.asnSnapshot"
            :locked="locked"
          />
          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (360°)" @click="activeTab = '360'" />
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lanjut ke Syarat" @click="activeTab = 'syarat'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 5: Syarat -->
        <q-tab-panel name="syarat" class="q-pa-none">
          <BlockSyarat
            :items="draft.syarat"
            :snapshot="context.snapshot"
            :asn-snapshot="context.asnSnapshot"
            :locked="locked"
          />
          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Diklat)" @click="activeTab = 'diklat'" />
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lanjut ke Potensi" @click="activeTab = 'potensi'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 6: Potensi -->
        <q-tab-panel name="potensi" class="q-pa-none">
          <BlockPotensi
            v-model:items="potensiItems"
            :locked="locked"
          />
          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Syarat)" @click="activeTab = 'syarat'" />
            <q-btn color="primary" text-color="dark" icon-right="chevron_right" label="Lihat Agregasi" @click="activeTab = 'agregasi'" unelevated />
          </div>
        </q-tab-panel>

        <!-- Tab 7: Agregasi -->
        <q-tab-panel name="agregasi" class="q-pa-none">
          <q-card flat bordered class="q-pa-md">
            <div class="text-h6 q-mb-xs">Hasil Agregasi Nilai Sesi</div>
            <div class="text-caption text-muted q-mb-md">
              Skor akhir dihitung secara live dari gabungan 6 dimensi berdasarkan bobot yang dikonfigurasi pada Sesi.
            </div>

            <div v-if="context.agregasi" class="q-gutter-y-md">
              <div class="row items-center justify-between bg-card q-pa-md rounded-borders">
                <div class="text-subtitle1 text-weight-bold">Skor Akhir Agregasi</div>
                <div class="text-h4 text-primary text-weight-bolder">
                  {{ context.agregasi.final !== null ? context.agregasi.final : 'Incomplete' }}
                </div>
              </div>

              <!-- Kategori Potensi & Box — visual focus -->
              <div class="row q-col-gutter-md q-mt-xs q-mb-md">
                <div class="col-12 col-sm-6">
                  <q-card flat bordered class="bg-card q-pa-md text-center">
                    <div class="text-caption text-muted q-mb-xs">Kategori Potensi</div>
                    <div class="text-h5 text-primary text-weight-bolder">
                      {{ context.agregasi.kategoriPotensi ?? 'Incomplete' }}
                    </div>
                  </q-card>
                </div>
                <div class="col-12 col-sm-6 flex flex-center">
                  <BoxChip v-if="context.agregasi.box !== null" :box="context.agregasi.box" large />
                  <span v-else class="text-muted">Box belum tersedia</span>
                </div>
              </div>

              <div class="table-scroll">
                <q-markup-table flat bordered dense>
                  <thead>
                    <tr>
                      <th class="text-left">Dimensi</th>
                      <th class="text-right">Total Nilai</th>
                      <th class="text-right">Achievable Max</th>
                      <th class="text-right">Normalized (%)</th>
                      <th class="text-right">Bobot (%)</th>
                      <th class="text-right">Weighted Score</th>
                      <th class="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(dim, key) in context.agregasi.dimensi" :key="key">
                      <td class="text-left text-capitalize text-weight-bold">{{ key }}</td>
                      <td class="text-right">{{ fmtMax3(dim.totalNilai) }}</td>
                      <td class="text-right">{{ fmtMax3(dim.achievableMax) }}</td>
                      <td class="text-right">{{ fmtMax3(dim.normalized * 100) }}%</td>
                      <td class="text-right">{{ fmtMax3(dim.weight) }}%</td>
                      <td class="text-right text-weight-bold">{{ fmtMax3(dim.weightedScore) }}</td>
                      <td class="text-center">
                        <q-chip size="xs" :color="dim.isComplete ? 'positive' : 'warning'" text-color="dark">
                          {{ dim.isComplete ? 'Selesai' : 'Belum' }}
                        </q-chip>
                      </td>
                    </tr>
                  </tbody>
                </q-markup-table>
              </div>
            </div>
          </q-card>

          <div class="row items-center justify-between q-mt-md nav-row">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Potensi)" @click="activeTab = 'potensi'" />
            <q-btn
              v-if="penugasanStatus !== 'disubmit'"
              color="primary"
              text-color="dark"
              icon="send"
              label="Submit Penilaian"
              :loading="submitting"
              @click="confirmSubmit"
              unelevated
            />
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </div>

    <!-- Submit Confirmation Dialog -->
    <PenilaianSubmitDialog v-model="showSubmitDialog" @submit="doSubmit" />
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import BlockBidang from '../../components/penilaian/BlockBidang.vue'
import BlockManajerial from '../../components/penilaian/BlockManajerial.vue'
import Block360 from '../../components/penilaian/Block360.vue'
import BlockDiklat from '../../components/penilaian/BlockDiklat.vue'
import BlockSyarat from '../../components/penilaian/BlockSyarat.vue'
import BlockPotensi from '../../components/penilaian/BlockPotensi.vue'
import PenilaianHeaderBar from '../../components/penilaian/PenilaianHeaderBar.vue'
import PenilaianSubmitDialog from '../../components/penilaian/PenilaianSubmitDialog.vue'
import BoxChip from '../../components/BoxChip.vue'
import { usePenilaianForm } from '../../composables/usePenilaianForm'

const route = useRoute()

function fmtMax3(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '-'
  return Number(n.toFixed(3)).toString()
}


const {
  sesiId,
  activeTab,
  loadingAssignments,
  loadingContext,
  saving,
  submitting,
  showSubmitDialog,
  errorMsg,
  mismatchWarning,
  context,
  kompetensiList,
  draft,
  potensiItems,
  isDirty,
  assessableIds,
  navIndex,
  penugasanStatus,
  readOnly,
  locked,
  bidangItems,
  manajerialItems,
  items360,
  subtotalBidang,
  subtotalManajerial,
  subtotal360,
  subtotalDiklat,
  subtotalSyarat,
  subtotalPotensi,
  overallTotal,
  goNav,
  loadData,
  saveDraft,
  confirmSubmit,
  doSubmit
} = usePenilaianForm()

onMounted(loadData)

watch(() => route.params.penugasanId, () => {
  if (route.params.penugasanId && route.params.penugasanId !== context.value?.penugasanId) {
    loadData()
  }
})
</script>

<style scoped>
.tabs-card {
  border-radius: 8px;
  overflow: hidden;
}
</style>
