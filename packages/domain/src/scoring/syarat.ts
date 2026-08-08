import { asnPangkatIndex, jenjangIndex, KATEGORI_NILAI_SKP_ORDER, normalizeKategoriNilaiSKP, pangkatIndex } from '../enums';
import type { ItemSyarat, KategoriNilaiSKP, SkalaSyarat, SkalaSyaratPredikat, SkalaSyaratRank } from '../enums';

export function syaratNilai(item: ItemSyarat, skala: SkalaSyarat | null): number {
	switch (item) {
		case 'pengalaman':
		case 'bidangIlmu':
			if (skala === 'Sesuai') return 25;
			if (skala === 'Relevan') return 15;
			return 5;
		case 'pangkat':
			if (skala === 'Lebih Tinggi') return 30;
			if (skala === 'Sesuai') return 20;
			return 10;
		case 'jenjangPendidikan':
			if (skala === 'Lebih Tinggi') return 20;
			if (skala === 'Sesuai') return 15;
			return 10;
		case 'predikatSKP':
			if (skala === 'Diatas Standar') return 30;
			if (skala === 'Sesuai Standar') return 20;
			return 10;
	}
}

export function rankGolonganRuang(golonganRuang: string | null): number | null {
	return pangkatIndex(golonganRuang);
}

export function comparePangkatIndex(a: number | null, b: number | null): SkalaSyaratRank | 'something wrong' {
	if (a === null || b === null) return 'something wrong';
	if (a > b) return 'Lebih Tinggi';
	if (a === b) return 'Sesuai';
	return 'Lebih Rendah';
}

export function comparePangkat(golonganRuangASN: string | null, syarat: string | null): SkalaSyaratRank | 'something wrong' {
	return comparePangkatIndex(pangkatIndex(golonganRuangASN), pangkatIndex(syarat));
}

export function compareAsnPangkat(
	asn: { pangkat: string | null; golonganRuang: string | null },
	syarat: string | null
): SkalaSyaratRank | 'something wrong' {
	return comparePangkatIndex(asnPangkatIndex(asn), pangkatIndex(syarat));
}

export function rankPendidikan(pendidikan: string | null): number | null {
	return jenjangIndex(pendidikan);
}

export function compareJenjangIndex(a: number | null, b: number | null): SkalaSyaratRank | 'something wrong' {
	if (a === null || b === null) return 'something wrong';
	if (a > b) return 'Lebih Tinggi';
	if (a === b) return 'Sesuai';
	return 'Lebih Rendah';
}

export function compareJenjang(pendidikanTerakhirASN: string | null, syarat: string | null): SkalaSyaratRank | 'something wrong' {
	return compareJenjangIndex(jenjangIndex(pendidikanTerakhirASN), jenjangIndex(syarat));
}

export function comparePredikatSKP(kategoriASN: KategoriNilaiSKP | null, syarat: string | null): SkalaSyaratPredikat | 'something wrong' {
	if (kategoriASN === null) return 'something wrong';
	const s = normalizeKategoriNilaiSKP(syarat ?? '');
	if (s === null) return 'something wrong';
	const aIndex = KATEGORI_NILAI_SKP_ORDER.indexOf(kategoriASN);
	const sIndex = KATEGORI_NILAI_SKP_ORDER.indexOf(s);
	if (aIndex > sIndex) return 'Diatas Standar';
	if (aIndex === sIndex) return 'Sesuai Standar';
	return 'Dibawah Standar';
}
