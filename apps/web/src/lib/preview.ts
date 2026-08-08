import {
	compareAsnPangkat,
	compareBidang,
	bidangNilai,
	bidangDeskripsi,
	bidangKeterangan,
	bidangRekomendasi,
	bidangSubResult,
	compareJenjang,
	compareManajerial,
	manajerialNilai,
	manajerialSubResult,
	sub360SubResult,
	comparePredikatSKP,
	syaratNilai,
	syaratDeskripsi,
	syaratSubResult,
	diklatNilai,
	diklatDeskripsi,
	diklatSubResult,
	type LevelBidang,
	type LabelBidang,
	type LabelManajerial,
	type Label360,
	type ItemSyarat,
	type SkalaSyarat,
	type SkalaDiklat,
	type JenisDiklat,
	type KategoriNilaiSKP,
	type HasilDimensi,
	type JalurPengembangan
} from '@hcdp/domain'

export interface ItemPreview {
	computedLabel: string | null
	nilaiKonversi: number
	hasConflict: boolean
}

export function calcBidangItemPreview(
	kompetensiId: string,
	skor: LevelBidang | null,
	levelWajib: LevelBidang | null,
	manualLabel: LabelBidang | 'something wrong' | null
): ItemPreview & { deskripsi: string | null } {
	if (manualLabel === 'something wrong') {
		return { computedLabel: 'something wrong', nilaiKonversi: 0, hasConflict: false, deskripsi: null }
	}
	const computed = skor && levelWajib ? compareBidang(skor, levelWajib) : null
	const effectiveLabel = manualLabel ?? computed
	const nilaiKonversi = bidangNilai(effectiveLabel)
	const hasConflict = manualLabel !== null && computed !== null && manualLabel !== computed
	const deskripsi = bidangDeskripsi(kompetensiId, effectiveLabel)
	return { computedLabel: computed, nilaiKonversi, hasConflict, deskripsi }
}

function calcSkorLabelPreview(
	skor: number | null,
	nilaiStandard: number | null,
	manualLabel: LabelManajerial | Label360 | 'something wrong' | null
): ItemPreview {
	if (manualLabel === 'something wrong') {
		return { computedLabel: 'something wrong', nilaiKonversi: 0, hasConflict: false }
	}
	const computed = skor !== null && nilaiStandard !== null ? compareManajerial(skor, nilaiStandard) : null
	const effectiveLabel = manualLabel ?? computed
	const nilaiKonversi = manajerialNilai(effectiveLabel as LabelManajerial | 'something wrong')
	const hasConflict = manualLabel !== null && computed !== null && manualLabel !== computed
	return { computedLabel: computed, nilaiKonversi, hasConflict }
}

export function calcManajerialItemPreview(
	skor: number | null,
	nilaiStandard: number | null,
	manualLabel: LabelManajerial | 'something wrong' | null
): ItemPreview {
	return calcSkorLabelPreview(skor, nilaiStandard, manualLabel)
}

export function calc360ItemPreview(
	skor: number | null,
	nilaiStandard: number | null,
	manualLabel: Label360 | 'something wrong' | null
): ItemPreview {
	return calcSkorLabelPreview(skor, nilaiStandard, manualLabel)
}

export function calcDiklatItemPreview(
	jenis: JenisDiklat,
	skalaNilai: SkalaDiklat | null,
	standardKosong: boolean
): { nilaiKonversi: number; deskripsi: string | null; isKosong: boolean } {
	if (standardKosong) {
		return { nilaiKonversi: 0, deskripsi: null, isKosong: true }
	}
	return { nilaiKonversi: diklatNilai(skalaNilai), deskripsi: diklatDeskripsi(jenis, skalaNilai), isKosong: false }
}

export function calcSyaratAutoLabel(
	item: ItemSyarat,
	asnVal: { pangkat?: string | null; golonganRuang?: string | null; pendidikanTerakhir?: string | null; kategoriNilaiSKP?: KategoriNilaiSKP | null },
	syaratVal: string | null
): SkalaSyarat | 'something wrong' | null {
	if (item === 'pangkat') return compareAsnPangkat({ pangkat: asnVal.pangkat ?? null, golonganRuang: asnVal.golonganRuang ?? null }, syaratVal)
	if (item === 'jenjangPendidikan') return compareJenjang(asnVal.pendidikanTerakhir ?? null, syaratVal)
	if (item === 'predikatSKP') return comparePredikatSKP(asnVal.kategoriNilaiSKP ?? null, syaratVal)
	return null
}

export function calcSyaratItemPreview(
	item: ItemSyarat,
	skalaNilai: SkalaSyarat | null,
	standardKosong: boolean
): { nilaiKonversi: number; deskripsi: string | null; isKosong: boolean } {
	if (standardKosong) {
		return { nilaiKonversi: 0, deskripsi: null, isKosong: true }
	}
	return { nilaiKonversi: syaratNilai(item, skalaNilai), deskripsi: syaratDeskripsi(item, skalaNilai), isKosong: false }
}

export function calcBlockSubtotal(nilaiKonversiList: Array<number | null>): number | null {
	const valid = nilaiKonversiList.filter((v): v is number => v !== null)
	if (valid.length === 0) return null
	const sum = valid.reduce((acc, v) => acc + v, 0)
	return Math.round((sum / valid.length) * 100) / 100
}

export function calcSubResultBidang(
	levels: (LevelBidang | null)[],
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan | null
): HasilDimensi {
	return bidangSubResult(levels, overrideKeterangan, overrideRekomendasi, jalur ?? undefined)
}

export function calcSubResultManajerial(
	scores: (number | null)[],
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan | null
): HasilDimensi {
	return manajerialSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur ?? undefined)
}

export function calcSubResult360(
	scores: (number | null)[],
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan | null
): HasilDimensi {
	return sub360SubResult(scores, overrideKeterangan, overrideRekomendasi, jalur ?? undefined)
}

export function calcSubResultDiklat(
	scores: (number | null)[],
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan | null
): HasilDimensi {
	return diklatSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur ?? undefined)
}

export function calcSubResultSyarat(
	scores: (number | null)[],
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan | null
): HasilDimensi {
	return syaratSubResult(scores, overrideKeterangan, overrideRekomendasi, jalur ?? undefined)
}

