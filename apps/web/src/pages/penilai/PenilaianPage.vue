<template>
  <q-page class="q-pa-md">
    <div class="row q-col-gutter-md">
      <!-- Sidebar List -->
      <div class="col-12 col-md-3">
        <AssignmentList
          :assignments="assignments"
          :selected-id="selectedPenugasanId"
          @select="selectAssignment"
        />
      </div>

      <!-- Main Form Area -->
      <div class="col-12 col-md-9">
        <div v-if="loadingAssignments || loadingContext" class="q-gutter-md">
          <q-skeleton type="rect" height="60px" />
          <q-skeleton type="rect" height="200px" />
          <q-skeleton type="rect" height="200px" />
        </div>

        <div v-else-if="errorMsg" class="q-pa-md">
          <q-banner class="bg-negative text-white rounded-borders">
            {{ errorMsg }}
            <template #action>
              <q-btn flat color="white" label="Coba Lagi" @click="loadData" />
            </template>
          </q-banner>
        </div>

        <div v-else-if="!context" class="text-center text-grey-6 q-pa-xl">
          <q-icon name="person_search" size="4rem" />
          <div class="text-h6 q-mt-md">Pilih ASN dari daftar di samping untuk memulai penilaian</div>
        </div>

        <div v-else class="form-content">
          <!-- Top Header Bar -->
          <q-card flat bordered class="q-mb-md header-card">
            <q-card-section class="q-pa-md row items-center justify-between">
              <div>
                <div class="row items-center q-gutter-x-sm">
                  <span class="text-h6 text-weight-bold">{{ context.asn.nama }}</span>
                  <q-chip dense size="sm" outline color="primary">NIP: {{ context.asn.nip }}</q-chip>
                  <q-badge :color="statusColor(penugasanStatus)" class="text-caption">
                    Status: {{ penugasanStatus }}
                  </q-badge>
                </div>
                <div class="text-caption text-grey-5 q-mt-xs">
                  Jabatan: {{ context.asn.jabatanNama || '-' }}
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="row items-center q-gutter-x-sm">
                <q-chip v-if="isDirty" color="warning" text-color="dark" dense size="sm" icon="edit">
                  Ada perubahan draf
                </q-chip>
                <q-btn
                  v-if="penugasanStatus !== 'disubmit'"
                  color="stone"
                  text-color="white"
                  icon="save"
                  label="Simpan Draf"
                  :loading="saving"
                  @click="saveDraft"
                />
                <q-btn
                  v-if="penugasanStatus !== 'disubmit'"
                  color="primary"
                  text-color="dark"
                  icon="send"
                  label="Submit Penilaian"
                  :loading="submitting"
                  @click="confirmSubmit"
                />
              </div>
            </q-card-section>
          </q-card>

          <!-- Warning Banner for Mismatch -->
          <q-banner v-if="mismatchWarning" class="bg-warning text-dark q-mb-md rounded-borders">
            <template #avatar><q-icon name="warning" color="dark" /></template>
            {{ mismatchWarning }}
          </q-banner>

          <!-- Reopen Notice -->
          <q-banner v-if="context.inputLocked" class="bg-info text-white q-mb-md rounded-borders">
            <template #avatar><q-icon name="lock" color="white" /></template>
            Penugasan dibuka kembali oleh Admin. Nilai skor dikunci, Anda hanya dapat mengubah override label jika diperlukan.
          </q-banner>

          <!-- Block 1: Bidang -->
          <BlockBidang
            :items="bidangItems"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="context.inputLocked"
          />

          <!-- Block 2: Manajerial -->
          <BlockManajerial
            :items="manajerialItems"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="context.inputLocked"
          />

          <!-- Block 3: 360 -->
          <Block360
            :items="items360"
            :snapshot="context.snapshot"
            :kompetensi-list="kompetensiList"
            :locked="context.inputLocked"
          />

          <!-- Block 4: Diklat -->
          <BlockDiklat
            :items="draft.diklat"
            :snapshot="context.snapshot"
            :locked="context.inputLocked"
          />

          <!-- Block 5: Syarat -->
          <BlockSyarat
            :items="draft.syarat"
            :snapshot="context.snapshot"
            :asn-detail="asnDetail"
            :locked="context.inputLocked"
          />
        </div>
      </div>
    </div>

    <!-- Submit Confirmation Dialog -->
    <q-dialog v-model="showSubmitDialog">
      <q-card style="min-width: 350px;">
        <q-card-section class="row items-center">
          <q-avatar icon="help_outline" color="primary" text-color="dark" />
          <span class="q-ml-sm text-subtitle1 text-weight-bold">Konfirmasi Submit Penilaian</span>
        </q-card-section>

        <q-card-section class="q-pt-none text-body2 text-grey-5">
          Apakah Anda yakin ingin menyelesaikan dan mengirimkan penilaian ini?
          Setelah disubmit, form akan terkunci dan tidak dapat diubah kembali kecuali dibuka oleh Admin.
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn flat label="Batal" v-close-popup />
          <q-btn color="primary" text-color="dark" label="Ya, Submit Sekarang" @click="doSubmit" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api, ApiError } from '../../api/client'
import type {
  PenugasanListItem,
  AssessmentContext,
  SavePenilaian,
  SaveKompetensi,
  SaveDiklat,
  SaveSyarat,
  KompetensiDTO,
  AsnDTO
} from '@hcdp/contract'
import { JENIS_DIKLAT, ITEM_SYARAT } from '@hcdp/domain'
import AssignmentList from '../../components/penilaian/AssignmentList.vue'
import BlockBidang from '../../components/penilaian/BlockBidang.vue'
import BlockManajerial from '../../components/penilaian/BlockManajerial.vue'
import Block360 from '../../components/penilaian/Block360.vue'
import BlockDiklat from '../../components/penilaian/BlockDiklat.vue'
import BlockSyarat from '../../components/penilaian/BlockSyarat.vue'

const route = useRoute()
const sesiId = computed(() => route.params.id as string)

const loadingAssignments = ref(false)
const loadingContext = ref(false)
const saving = ref(false)
const submitting = ref(false)
const showSubmitDialog = ref(false)
const errorMsg = ref<string | null>(null)
const mismatchWarning = ref<string | null>(null)

const assignments = ref<PenugasanListItem[]>([])
const selectedPenugasanId = ref<string | null>(null)
const context = ref<AssessmentContext | null>(null)
const asnDetail = ref<AsnDTO | null>(null)
const kompetensiList = ref<KompetensiDTO[]>([])

const draft = reactive<SavePenilaian>({
  kompetensi: [],
  diklat: [],
  syarat: []
})

const isDirty = ref(false)

const penugasanStatus = computed(() => {
  const cur = assignments.value.find(a => a.id === selectedPenugasanId.value)
  return cur?.status ?? 'draft'
})

const bidangItems = computed(() => draft.kompetensi.filter(k => k.kategori === 'bidang'))
const manajerialItems = computed(() => draft.kompetensi.filter(k => k.kategori === 'manajerial'))
const items360 = computed(() => draft.kompetensi.filter(k => k.kategori === '360'))

function statusColor(status: string): string {
  switch (status) {
    case 'disubmit': return 'positive'
    case 'reopened': return 'warning'
    default: return 'grey-7'
  }
}

async function loadAssignments() {
  if (!sesiId.value) return
  loadingAssignments.value = true
  errorMsg.value = null
  try {
    const [resPenugasan, resKompetensi] = await Promise.all([
      api.penugasan.list(sesiId.value, 'penilai'),
      api.kompetensi.list('penilai')
    ])
    assignments.value = resPenugasan.items
    const firstItem = resPenugasan.items[0]
    if (firstItem && !selectedPenugasanId.value) {
      selectAssignment(firstItem.id)
    }
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal memuat penugasan'
  } finally {
    loadingAssignments.value = false
  }
}

async function selectAssignment(id: string) {
  selectedPenugasanId.value = id
  loadingContext.value = true
  mismatchWarning.value = null
  isDirty.value = false
  try {
    const ctx = await api.penilaian.context(id, 'penilai')
    context.value = ctx
    initDraft(ctx)

    // Also fetch detail ASN for syarat info
    try {
      const asnRes = await api.asn.detail(ctx.asn.id, 'penilai')
      asnDetail.value = asnRes.asn
    } catch {
      asnDetail.value = null
    }
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal memuat detail penilaian'
  } finally {
    loadingContext.value = false
  }
}

function initDraft(ctx: AssessmentContext) {
  // Initialize draft kompetensi from snapshot + master list + existing nilai
  const kompetensiItems: SaveKompetensi[] = []

  // Bidang items from snapshot.bidangs
  for (const b of ctx.snapshot.bidangs) {
    const existing = ctx.nilai.kompetensi.find(n => n.kompetensiId === b.kompetensiId)
    kompetensiItems.push({
      kompetensiId: b.kompetensiId,
      kategori: 'bidang',
      skor: existing?.skor ?? null,
      label: existing?.label ?? null,
      alasan: existing?.alasan ?? null
    })
  }

  // Manajerial & 360 items from master kompetensi list (rendered in separate blocks)
  for (const k of kompetensiList.value) {
    if (k.kategori === 'manajerial' || k.kategori === '360') {
      const existing = ctx.nilai.kompetensi.find(n => n.kompetensiId === k.id)
      kompetensiItems.push({
        kompetensiId: k.id,
        kategori: k.kategori,
        skor: existing?.skor ?? null,
        label: existing?.label ?? null,
        alasan: existing?.alasan ?? null
      })
    }
  }

  // Initialize draft diklat
  const diklatItems: SaveDiklat[] = JENIS_DIKLAT.map(jenis => {
    const existing = ctx.nilai.diklat.find(d => d.jenis === jenis)
    return {
      jenis,
      skalaNilai: existing?.skalaNilai ?? null,
      catatan: existing?.catatan ?? null
    }
  })

  // Initialize draft syarat
  const syaratItems: SaveSyarat[] = ITEM_SYARAT.map(item => {
    const existing = ctx.nilai.syarat.find(s => s.item === item)
    return {
      item,
      skalaNilai: existing?.skalaNilai ?? null,
      catatan: existing?.catatan ?? null
    }
  })

  draft.kompetensi = kompetensiItems
  draft.diklat = diklatItems
  draft.syarat = syaratItems
}

watch(draft, () => {
  isDirty.value = true
}, { deep: true })

async function saveDraft() {
  if (!selectedPenugasanId.value) return
  saving.value = true
  mismatchWarning.value = null
  try {
    const updatedCtx = await api.penilaian.save(selectedPenugasanId.value, draft, 'penilai')
    context.value = updatedCtx
    isDirty.value = false

    // Consistency check preview vs server
    let mismatchCount = 0
    for (const k of updatedCtx.nilai.kompetensi) {
      const dItem = draft.kompetensi.find(x => x.kompetensiId === k.kompetensiId)
      if (dItem && dItem.label && dItem.label !== k.label) {
        mismatchCount++
      }
    }
    if (mismatchCount > 0) {
      mismatchWarning.value = `Peringatan: Ada ${mismatchCount} label hasil kalkulasi server berbeda dari preview client.`
    }
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal menyimpan draf'
  } finally {
    saving.value = false
  }
}

function confirmSubmit() {
  showSubmitDialog.value = true
}

async function doSubmit() {
  if (!selectedPenugasanId.value) return
  showSubmitDialog.value = false
  submitting.value = true
  mismatchWarning.value = null
  try {
    await api.penilaian.save(selectedPenugasanId.value, draft, 'penilai')
    await api.penilaian.submit(selectedPenugasanId.value, 'penilai')
    await loadAssignments()
    await selectAssignment(selectedPenugasanId.value)
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal submit penilaian'
  } finally {
    submitting.value = false
  }
}

function loadData() {
  loadAssignments()
}

onMounted(() => {
  loadAssignments()
})
</script>

<style scoped>
.header-card {
  border-radius: 8px;
}
</style>
