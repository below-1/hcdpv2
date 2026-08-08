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

    <div v-else-if="!context" class="text-center text-grey-6 q-pa-xl">
      <q-icon name="person_search" size="4rem" />
      <div class="text-h6 q-mt-md">Penugasan tidak ditemukan</div>
      <q-btn color="primary" label="Kembali ke Daftar" :to="`/sesi/${sesiId}/nilai`" class="q-mt-sm" unelevated />
    </div>

    <div v-else class="form-content">
      <!-- Sticky Top Header Bar -->
      <q-card flat bordered class="q-mb-md header-card sticky-header">
        <q-card-section class="q-pa-md row items-center justify-between">
          <div class="row items-center q-gutter-x-sm wrap">
            <q-btn flat round icon="arrow_back" :to="`/sesi/${sesiId}/nilai`" class="q-mr-xs" />
            <div>
              <div class="row items-center q-gutter-x-sm wrap">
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
          </div>

          <!-- Action & Summary -->
          <div class="row items-center q-gutter-x-sm wrap">
            <div class="text-right q-mr-md" v-if="overallTotal !== null">
              <div class="text-caption text-grey-5">Skor Rata-Rata</div>
              <div class="text-h6 text-weight-bold text-primary">{{ overallTotal }}</div>
            </div>

            <q-btn flat round dense color="primary" icon="chevron_left" :disable="navIndex <= 0" @click="goNav(-1)">
              <q-tooltip>ASN sebelumnya</q-tooltip>
            </q-btn>
            <q-btn flat round dense color="primary" icon="chevron_right" :disable="navIndex === -1 || navIndex >= assessableIds.length - 1" @click="goNav(1)">
              <q-tooltip>ASN berikutnya</q-tooltip>
            </q-btn>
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
          class="text-grey-5 bg-stone-900"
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
          <div class="row items-center justify-between q-mt-md">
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
          <div class="row items-center justify-between q-mt-md">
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
          <div class="row items-center justify-between q-mt-md">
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
          <div class="row items-center justify-between q-mt-md">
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
          <div class="row items-center justify-between q-mt-md">
            <q-btn flat color="primary" icon="chevron_left" label="Sebelumnya (Syarat)" @click="activeTab = 'syarat'" />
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
import { useRoute, useRouter } from 'vue-router'
import { api, ApiError } from '../../api/client'
import type {
  PenugasanListItem,
  AssessmentContext,
  SavePenilaian,
  SaveKompetensi,
  SaveDiklat,
  SaveSyarat,
  KompetensiDTO
} from '@hcdp/contract'
import { JENIS_DIKLAT, ITEM_SYARAT, POTENSI_ITEM_KEYS } from '@hcdp/domain'
import type { LevelBidang, LabelBidang, SkalaSyarat, PotensiItemKey } from '@hcdp/domain'
import {
  calcBidangItemPreview,
  calcManajerialItemPreview,
  calc360ItemPreview,
  calcDiklatItemPreview,
  calcSyaratItemPreview,
  calcSyaratAutoLabel,
  calcBlockSubtotal
} from '../../lib/preview'
import BlockBidang from '../../components/penilaian/BlockBidang.vue'
import BlockManajerial from '../../components/penilaian/BlockManajerial.vue'
import Block360 from '../../components/penilaian/Block360.vue'
import BlockDiklat from '../../components/penilaian/BlockDiklat.vue'
import BlockSyarat from '../../components/penilaian/BlockSyarat.vue'
import BlockPotensi from '../../components/penilaian/BlockPotensi.vue'

const route = useRoute()
const router = useRouter()
const sesiId = computed(() => route.params.id as string)
const penugasanId = computed(() => route.params.penugasanId as string)

const activeTab = ref<'bidang' | 'manajerial' | '360' | 'diklat' | 'syarat' | 'potensi'>('bidang')

const loadingAssignments = ref(false)
const loadingContext = ref(false)
const saving = ref(false)
const submitting = ref(false)
const showSubmitDialog = ref(false)
const errorMsg = ref<string | null>(null)
const mismatchWarning = ref<string | null>(null)

const assignments = ref<PenugasanListItem[]>([])
const context = ref<AssessmentContext | null>(null)
const kompetensiList = ref<KompetensiDTO[]>([])

const draft = reactive<SavePenilaian>({
  kompetensi: [],
  diklat: [],
  syarat: []
})

const isDirty = ref(false)

const assessableIds = computed(() => assignments.value.filter((a) => a.status !== 'disubmit').map((a) => a.id))
const navIndex = computed(() => assessableIds.value.indexOf(penugasanId.value))

const penugasanStatus = computed(() => {
  const cur = assignments.value.find(a => a.id === penugasanId.value)
  return cur?.status ?? 'draft'
})

const readOnly = computed(() => penugasanStatus.value === 'disubmit')
const locked = computed(() => readOnly.value || context.value?.inputLocked === true)

const bidangItems = computed(() => draft.kompetensi.filter(k => k.kategori === 'bidang'))
const manajerialItems = computed(() => draft.kompetensi.filter(k => k.kategori === 'manajerial'))
const items360 = computed(() => draft.kompetensi.filter(k => k.kategori === '360'))

// Live subtotal computations for tab badges
function getLevelWajib(kompetensiId: string): LevelBidang | null {
  if (!context.value) return null
  const b = context.value.snapshot.bidangs.find(x => x.kompetensiId === kompetensiId)
  return (b?.levelWajib as LevelBidang) ?? null
}

function getNilaiStandard(kompetensiId: string, kategori: 'manajerial' | '360'): number | null {
  if (!context.value) return null
  const o = context.value.snapshot.overrides.find(x => x.kompetensiId === kompetensiId && x.kategori === kategori)
  return o?.nilaiStandard ?? 4
}

const subtotalBidang = computed(() => {
  if (!context.value) return null
  const scores = bidangItems.value.map(item => {
    const lw = getLevelWajib(item.kompetensiId)
    return calcBidangItemPreview(item.kompetensiId, item.skor as LevelBidang | null, lw, item.label as LabelBidang | 'something wrong' | null).nilaiKonversi
  })
  return calcBlockSubtotal(scores)
})

const subtotalManajerial = computed(() => {
  if (!context.value) return null
  const scores = manajerialItems.value.map(item => {
    const std = getNilaiStandard(item.kompetensiId, 'manajerial')
    return calcManajerialItemPreview(item.skor as number | null, std, item.label as any).nilaiKonversi
  })
  return calcBlockSubtotal(scores)
})

const subtotal360 = computed(() => {
  if (!context.value) return null
  const scores = items360.value.map(item => {
    const std = getNilaiStandard(item.kompetensiId, '360')
    return calc360ItemPreview(item.skor as number | null, std, item.label as any).nilaiKonversi
  })
  return calcBlockSubtotal(scores)
})

const subtotalDiklat = computed(() => {
  if (!context.value) return null
  const scores = draft.diklat.map(item => {
    const std = context.value?.snapshot.diklats.find(d => d.jenis === item.jenis)
    const empty = !std || (std.modeKonten === 'daftar' ? std.daftar.length === 0 : (!std.deskripsi || std.deskripsi.trim() === ''))
    return calcDiklatItemPreview(item.jenis, item.skalaNilai ?? null, empty).nilaiKonversi
  })
  return calcBlockSubtotal(scores)
})

const subtotalSyarat = computed(() => {
  if (!context.value) return null
  const scores = draft.syarat.map(item => {
    const s = context.value?.snapshot.syarats.find(x => x.item === item.item)
    const empty = !s || !s.nilai || s.nilai.trim() === ''
    const asnData = {
      pangkat: context.value?.asnSnapshot.pangkat ?? null,
      golonganRuang: context.value?.asnSnapshot.golonganRuang ?? null,
      pendidikanTerakhir: context.value?.asnSnapshot.pendidikanTerakhir ?? null,
      kategoriNilaiSKP: context.value?.asnSnapshot.kategoriNilaiSKP ?? null
    }
    const autoLabel = calcSyaratAutoLabel(item.item, asnData, s ? s.nilai : null)
    const effectiveSkala = item.skalaNilai ?? (autoLabel as SkalaSyarat | null)
    return calcSyaratItemPreview(item.item, effectiveSkala, empty).nilaiKonversi
  })
  return calcBlockSubtotal(scores)
})

const potensiItems = reactive<Record<PotensiItemKey, number>>({
  KB: 0, KK: 0, MM: 0, PK: 0, POL: 0, TEG: 0, PD: 0, KD: 0, TAAT: 0, SE: 0, DTS: 0, MB: 0, ID: 0
})

const subtotalPotensi = computed(() => {
  let sum = 0
  for (const k of POTENSI_ITEM_KEYS) {
    const val = potensiItems[k]
    if (val === undefined || val === null || isNaN(val) || val < 0 || val > 100) return null
    sum += Number(val)
  }
  return Number((sum / POTENSI_ITEM_KEYS.length).toFixed(2))
})

const overallTotal = computed(() => {
  const valid = [subtotalBidang.value, subtotalManajerial.value, subtotal360.value, subtotalDiklat.value, subtotalSyarat.value, subtotalPotensi.value].filter((v): v is number => v !== null)
  if (valid.length === 0) return null
  const sum = valid.reduce((acc, v) => acc + v, 0)
  return Math.round((sum / valid.length) * 100) / 100
})

function statusColor(status: string): string {
  switch (status) {
    case 'disubmit': return 'positive'
    case 'reopened': return 'warning'
    default: return 'grey-7'
  }
}

function goNav(dir: -1 | 1) {
  const next = assessableIds.value[navIndex.value + dir]
  if (next) router.push(`/sesi/${sesiId.value}/nilai/${next}`)
}

async function loadData() {
  if (!sesiId.value || !penugasanId.value) return
  loadingAssignments.value = true
  errorMsg.value = null
  try {
    const [resPenugasan, resKompetensi] = await Promise.all([
      api.penugasan.list(sesiId.value, 'penilai'),
      api.kompetensi.list('penilai')
    ])
    assignments.value = resPenugasan.items
    kompetensiList.value = resKompetensi.items

    const current = resPenugasan.items.find((a) => a.id === penugasanId.value)
    if (!current) {
      router.replace(`/sesi/${sesiId.value}/nilai`)
      return
    }

    loadingAssignments.value = false
    await loadContext()
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal memuat penugasan'
  } finally {
    loadingAssignments.value = false
  }
}

async function loadContext() {
  loadingContext.value = true
  mismatchWarning.value = null
  isDirty.value = false
  try {
    const [ctx, resPotensi] = await Promise.all([
      api.penilaian.context(penugasanId.value, 'penilai'),
      api.penilaian.getPotensi(penugasanId.value, 'penilai').catch(() => null)
    ])
    context.value = ctx
    initDraft(ctx)
    if (resPotensi && resPotensi.items) {
      for (const k of POTENSI_ITEM_KEYS) {
        potensiItems[k] = resPotensi.items[k] ?? 0
      }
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

watch(potensiItems, () => {
  isDirty.value = true
}, { deep: true })

async function saveDraft() {
  saving.value = true
  mismatchWarning.value = null
  try {
    const updatedCtx = await api.penilaian.save(penugasanId.value, draft, 'penilai')
    await api.penilaian.savePotensi(penugasanId.value, { items: { ...potensiItems } }, 'penilai')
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
  showSubmitDialog.value = false
  submitting.value = true
  mismatchWarning.value = null
  try {
    await api.penilaian.save(penugasanId.value, draft, 'penilai')
    await api.penilaian.savePotensi(penugasanId.value, { items: { ...potensiItems } }, 'penilai')
    await api.penilaian.submit(penugasanId.value, 'penilai')
    router.push(`/sesi/${sesiId.value}/nilai`)
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : 'Gagal submit penilaian'
  } finally {
    submitting.value = false
  }
}

onMounted(loadData)
watch(() => route.params.penugasanId, () => {
  if (route.params.penugasanId && route.params.penugasanId !== context.value?.penugasanId) {
    loadData()
  }
})
</script>

<style scoped>
.header-card {
  border-radius: 8px;
}
.sticky-header {
  position: sticky;
  top: 50px;
  z-index: 90;
}
.tabs-card {
  border-radius: 8px;
  overflow: hidden;
}
</style>
