import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, ApiError } from '../api/client'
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
import type { LevelBidang, LabelBidang, LabelManajerial, Label360, SkalaSyarat, PotensiItemKey } from '@hcdp/domain'
import {
  calcBidangItemPreview,
  calcManajerialItemPreview,
  calc360ItemPreview,
  calcDiklatItemPreview,
  calcSyaratItemPreview,
  calcSyaratAutoLabel,
  calcBlockSubtotal
} from '../lib/preview'

export function usePenilaianForm() {
  const route = useRoute()
  const router = useRouter()

  const sesiId = computed(() => route.params.id as string)
  const penugasanId = computed(() => route.params.penugasanId as string)

  const activeTab = ref<'bidang' | 'manajerial' | '360' | 'diklat' | 'syarat' | 'potensi' | 'agregasi'>('bidang')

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

  const potensiItems = reactive<Record<PotensiItemKey, number>>({
    KB: 0, KK: 0, MM: 0, PK: 0, POL: 0, TEG: 0, PD: 0, KD: 0, TAAT: 0, SE: 0, DTS: 0, MB: 0, ID: 0
  })

  const isDirty = ref(false)
  const isInitializing = ref(false)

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
      return calcManajerialItemPreview(item.skor as number | null, std, item.label as LabelManajerial | 'something wrong' | null).nilaiKonversi
    })
    return calcBlockSubtotal(scores)
  })

  const subtotal360 = computed(() => {
    if (!context.value) return null
    const scores = items360.value.map(item => {
      const std = getNilaiStandard(item.kompetensiId, '360')
      return calc360ItemPreview(item.skor as number | null, std, item.label as Label360 | 'something wrong' | null).nilaiKonversi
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
    const valid = [
      subtotalBidang.value,
      subtotalManajerial.value,
      subtotal360.value,
      subtotalDiklat.value,
      subtotalSyarat.value,
      subtotalPotensi.value
    ].filter((v): v is number => v !== null)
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

  function initDraft(ctx: AssessmentContext) {
    const kompetensiItems: SaveKompetensi[] = []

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

    const diklatItems: SaveDiklat[] = JENIS_DIKLAT.map(jenis => {
      const existing = ctx.nilai.diklat.find(d => d.jenis === jenis)
      return {
        jenis,
        skalaNilai: existing?.skalaNilai ?? null,
        catatan: existing?.catatan ?? null
      }
    })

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
    if (!isInitializing.value) {
      isDirty.value = true
    }
  }, { deep: true })

  watch(potensiItems, () => {
    if (!isInitializing.value) {
      isDirty.value = true
    }
  }, { deep: true })

  async function loadContext() {
    loadingContext.value = true
    mismatchWarning.value = null
    isInitializing.value = true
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
      await nextTick()
      isDirty.value = false
    } catch (err) {
      errorMsg.value = err instanceof ApiError ? err.message : 'Gagal memuat detail penilaian'
    } finally {
      isInitializing.value = false
      loadingContext.value = false
    }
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

  async function saveDraft() {
    saving.value = true
    mismatchWarning.value = null
    try {
      const updatedCtx = await api.penilaian.save(penugasanId.value, draft, 'penilai')
      await api.penilaian.savePotensi(penugasanId.value, { items: { ...potensiItems } }, 'penilai')
      context.value = updatedCtx
      isDirty.value = false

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

  return {
    sesiId,
    penugasanId,
    activeTab,
    loadingAssignments,
    loadingContext,
    saving,
    submitting,
    showSubmitDialog,
    errorMsg,
    mismatchWarning,
    assignments,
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
    statusColor,
    goNav,
    loadData,
    saveDraft,
    confirmSubmit,
    doSubmit
  }
}
