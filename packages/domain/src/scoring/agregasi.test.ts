import { describe, expect, it } from 'bun:test';
import { DEFAULT_BOBOT_DIMENSI } from '../types';
import { aggregatePenilaian, boxKategori, kategoriPotensiFromSkor } from './agregasi';

describe('aggregatePenilaian', () => {
	const defaultBobot = DEFAULT_BOBOT_DIMENSI;

	it('returns final score when all 6 dimensions are complete', () => {
		const result = aggregatePenilaian({
			bobot: defaultBobot,
			bidang: [{ nilaiKonversi: 3 }, { nilaiKonversi: 3 }], // max 6, total 6 -> normalized 1.0 -> weighted 20
			manajerial: [{ nilaiKonversi: 4 }, { nilaiKonversi: 4 }], // max 8, total 8 -> normalized 1.0 -> weighted 20
			'360': [{ nilaiKonversi: 4 }], // max 4, total 4 -> normalized 1.0 -> weighted 20
			diklat: [{ nilaiKonversi: 4 }], // max 4, total 4 -> normalized 1.0 -> weighted 15
			syarat: [
				{ nilaiKonversi: 25, maxPossibleNilai: 25 },
				{ nilaiKonversi: 30, maxPossibleNilai: 30 },
				{ nilaiKonversi: 20, maxPossibleNilai: 20 },
				{ nilaiKonversi: 30, maxPossibleNilai: 30 }
			], // max 105, total 105 -> normalized 1.0 -> weighted 15
			potensi: { skor: 100 } // normalized 1.0 -> weighted 10
		});

		expect(result.final).toBe(100);
		expect(result.dimensi.bidang.isComplete).toBe(true);
		expect(result.dimensi.bidang.normalized).toBe(1);
		expect(result.dimensi.bidang.weightedScore).toBe(20);
	});

	it('returns final null when any dimension is incomplete (Option M)', () => {
		const result = aggregatePenilaian({
			bobot: defaultBobot,
			bidang: [{ nilaiKonversi: 3 }, { nilaiKonversi: null }], // incomplete
			manajerial: [{ nilaiKonversi: 4 }],
			'360': [{ nilaiKonversi: 4 }],
			diklat: [{ nilaiKonversi: 4 }],
			syarat: [{ nilaiKonversi: 25, maxPossibleNilai: 25 }],
			potensi: { skor: 80 }
		});

		expect(result.final).toBeNull();
		expect(result.dimensi.bidang.isComplete).toBe(false);
		expect(result.dimensi.manajerial.isComplete).toBe(true);
		expect(result.dimensi.potensi.normalized).toBe(0.8);
	});

	it('excludes empty diklat from denominator and total', () => {
		const result = aggregatePenilaian({
			bobot: defaultBobot,
			bidang: [{ nilaiKonversi: 3 }],
			manajerial: [{ nilaiKonversi: 4 }],
			'360': [{ nilaiKonversi: 4 }],
			diklat: [
				{ nilaiKonversi: 4 },
				{ nilaiKonversi: 4 },
				{ nilaiKonversi: null, isEmptyDiklat: true } // empty unassigned item
			], // achievable max should be 8 (2 * 4), not 12
			syarat: [{ nilaiKonversi: 25, maxPossibleNilai: 25 }],
			potensi: { skor: 100 }
		});

		expect(result.dimensi.diklat.achievableMax).toBe(8);
		expect(result.dimensi.diklat.totalNilai).toBe(8);
		expect(result.dimensi.diklat.isComplete).toBe(true);
		expect(result.final).toBe(100);
	});

	it('fills kategoriPotensi but leaves box null in aggregatePenilaian', () => {
		const result = aggregatePenilaian({
			bobot: defaultBobot,
			bidang: [{ nilaiKonversi: 3 }],
			manajerial: [{ nilaiKonversi: 4 }],
			'360': [{ nilaiKonversi: 4 }],
			diklat: [{ nilaiKonversi: 4 }],
			syarat: [{ nilaiKonversi: 25, maxPossibleNilai: 25 }],
			potensi: { skor: 100 }
		});
		expect(result.kategoriPotensi).toBe('Potensial Tinggi');
		expect(result.box).toBeNull();
	});

	it('kategoriPotensi is null when final is null', () => {
		const result = aggregatePenilaian({
			bobot: defaultBobot,
			bidang: [{ nilaiKonversi: 3 }, { nilaiKonversi: null }],
			manajerial: [{ nilaiKonversi: 4 }],
			'360': [{ nilaiKonversi: 4 }],
			diklat: [{ nilaiKonversi: 4 }],
			syarat: [{ nilaiKonversi: 25, maxPossibleNilai: 25 }],
			potensi: { skor: 80 }
		});
		expect(result.final).toBeNull();
		expect(result.kategoriPotensi).toBeNull();
	});
});

describe('kategoriPotensiFromSkor', () => {
	it('buckets by continuous cut on rounded score', () => {
		expect(kategoriPotensiFromSkor(0)).toBe('Potensial Rendah');
		expect(kategoriPotensiFromSkor(25.99)).toBe('Potensial Rendah');
		expect(kategoriPotensiFromSkor(26)).toBe('Potensial Menengah');
		expect(kategoriPotensiFromSkor(39)).toBe('Potensial Menengah');
		expect(kategoriPotensiFromSkor(39.99)).toBe('Potensial Tinggi');
		expect(kategoriPotensiFromSkor(40)).toBe('Potensial Tinggi');
		expect(kategoriPotensiFromSkor(100)).toBe('Potensial Tinggi');
	});

	it('returns null for null final', () => {
		expect(kategoriPotensiFromSkor(null)).toBeNull();
	});
});

describe('boxKategori', () => {
	it('maps the full confirmed matrix', () => {
		const cases: Array<[string, string, number]> = [
			['Potensial Rendah', 'Perlu Perbaikan', 1],
			['Potensial Rendah', 'Sesuai Ekspektasi', 2],
			['Potensial Menengah', 'Perlu Perbaikan', 3],
			['Potensial Rendah', 'Diatas Ekspektasi', 4],
			['Potensial Menengah', 'Sesuai Ekspektasi', 5],
			['Potensial Tinggi', 'Perlu Perbaikan', 6],
			['Potensial Menengah', 'Diatas Ekspektasi', 7],
			['Potensial Tinggi', 'Sesuai Ekspektasi', 8],
			['Potensial Tinggi', 'Diatas Ekspektasi', 9]
		];
		for (const [kategori, predikat, box] of cases) {
			expect(boxKategori(kategori as never, predikat)).toBe(box);
		}
	});

	it('normalizes legacy/variant predikat strings before matching', () => {
		expect(boxKategori('Potensial Tinggi', 'Di atas Ekspektasi')).toBe(9);
		expect(boxKategori('Potensial Tinggi', 'Di bawah Ekspektasi')).toBe(6);
		expect(boxKategori('Potensial Menengah', 'Perlu Perbaikan')).toBe(3);
	});

	it('returns null when kategori or predikat is null/empty/unknown', () => {
		expect(boxKategori(null, 'Sesuai Ekspektasi')).toBeNull();
		expect(boxKategori('Potensial Tinggi', null)).toBeNull();
		expect(boxKategori('Potensial Tinggi', '')).toBeNull();
		expect(boxKategori('Potensial Tinggi', 'Gugur')).toBeNull();
	});
});
