import { describe, expect, test } from 'bun:test';
import type { Kompetensi, PenilaianDiklat, PenilaianKompetensi, PenilaianPotensi, PenilaianSyarat, StandarDiklat, StandarKompetensi, StandarSyarat } from '../types';
import { missingRequiredItems, sumNilai, sumNilaiKonversi } from './penilaian';

const bidangs: StandarKompetensi[] = [
	{ id: 'b1', standarId: 's', kompetensiId: 'k1', levelWajib: 'CUKUP' },
	{ id: 'b2', standarId: 's', kompetensiId: 'k2', levelWajib: 'BAIK' }
];
const manajerial: Kompetensi[] = [{ id: 'm1', kategori: 'manajerial', kode: 1, nama: 'Manajerial 1' }];
const tigaEnamNol: Kompetensi[] = [{ id: 't1', kategori: '360', kode: 1, nama: '360 1' }];
const diklats: StandarDiklat[] = [{ id: 'd1', standarId: 's', jenis: 'teknis', modeKonten: 'daftar', daftar: ['A'], deskripsi: null, kepentingan: 'Penting' }];
const syarats: StandarSyarat[] = [{ id: 'sy1', standarId: 's', item: 'pangkat', nilai: 'IIIb', kepentingan: 'Penting' }];

const emptyPotensi: PenilaianPotensi | null = null;

function rowsK(partials: Array<Partial<PenilaianKompetensi>>): PenilaianKompetensi[] {
	return partials.map((p) => ({
		id: 'id',
		penugasanId: 'pg',
		kompetensiId: 'k',
		kategori: 'bidang',
		skor: null,
		label: null,
		nilaiKonversi: null,
		alasan: null,
		...p
	})) as PenilaianKompetensi[];
}

function rowsD(partials: Array<Partial<PenilaianDiklat>>): PenilaianDiklat[] {
	return partials.map((p) => ({
		id: 'id',
		penugasanId: 'pg',
		jenis: 'teknis',
		skalaNilai: null,
		nilaiKonversi: null,
		catatan: null,
		...p
	})) as PenilaianDiklat[];
}

function rowsS(partials: Array<Partial<PenilaianSyarat>>): PenilaianSyarat[] {
	return partials.map((p) => ({
		id: 'id',
		penugasanId: 'pg',
		item: 'pangkat',
		skalaNilai: null,
		nilaiKonversi: null,
		catatan: null,
		...p
	})) as PenilaianSyarat[];
}

const BASE = {
	bidangs,
	diklats,
	syarats,
	manajerial,
	tigaEnamNol,
	potensi: emptyPotensi
};

describe('core/penilaian missingRequiredItems', () => {
	test('fully complete assessment reports no missing', () => {
		const missing = missingRequiredItems({
			...BASE,
			kompetensiRows: rowsK([
				{ kompetensiId: 'k1', kategori: 'bidang', label: 'Sesuai Standar' },
				{ kompetensiId: 'k2', kategori: 'bidang', label: 'Sesuai Standar' },
				{ kompetensiId: 'm1', kategori: 'manajerial', label: 'Sesuai Standar' },
				{ kompetensiId: 't1', kategori: '360', label: 'Sesuai Standar' }
			]),
			diklatRows: rowsD([{ jenis: 'teknis', skalaNilai: 'Sesuai' }]),
			syaratRows: rowsS([{ item: 'pangkat', skalaNilai: 'Sesuai' }]),
			potensi: { penugasanId: 'pg', items: {} as never, skor: 80 }
		});
		expect(missing).toEqual([]);
	});

	test('missing each category reported with prefix', () => {
		const missing = missingRequiredItems({ ...BASE, kompetensiRows: rowsK([]), diklatRows: rowsD([]), syaratRows: rowsS([]), potensi: null });
		expect(missing).toContain('bidang:k1');
		expect(missing).toContain('bidang:k2');
		expect(missing).toContain('manajerial:m1');
		expect(missing).toContain('360:t1');
		expect(missing).toContain('diklat:teknis');
		expect(missing).toContain('syarat:pangkat');
		expect(missing).toContain('potensi');
	});

	test('labeled kompetensi counts as filled even if skor null', () => {
		const missing = missingRequiredItems({
			...BASE,
			kompetensiRows: rowsK([{ kompetensiId: 'k1', kategori: 'bidang', skor: null, label: 'Sesuai Standar' }]),
			diklatRows: rowsD([]),
			syaratRows: rowsS([]),
			potensi: { penugasanId: 'pg', items: {} as never, skor: 80 }
		});
		expect(missing).not.toContain('bidang:k1');
	});

	test('empty diklat/syarat template rows are not required', () => {
		const emptyDiklat: StandarDiklat = { ...diklats[0], daftar: [] };
		const emptySyarat: StandarSyarat = { ...syarats[0], nilai: '' };
		const missing = missingRequiredItems({
			...BASE,
			bidangs: [],
			diklats: [emptyDiklat],
			syarats: [emptySyarat],
			kompetensiRows: rowsK([]),
			diklatRows: rowsD([]),
			syaratRows: rowsS([]),
			potensi: { penugasanId: 'pg', items: {} as never, skor: 80 }
		});
		expect(missing).not.toContain('diklat:teknis');
		expect(missing).not.toContain('syarat:pangkat');
	});
});

describe('core/penilaian sums', () => {
	test('sumNilaiKonversi treats null as 0', () => {
		expect(sumNilaiKonversi([{ nilaiKonversi: 2 }, { nilaiKonversi: null }, { nilaiKonversi: 3 }])).toBe(5);
		expect(sumNilaiKonversi([])).toBe(0);
	});

	test('sumNilai treats null as 0', () => {
		expect(sumNilai([2, null, 3])).toBe(5);
		expect(sumNilai([])).toBe(0);
	});
});
