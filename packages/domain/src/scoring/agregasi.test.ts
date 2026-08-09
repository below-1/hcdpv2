import { describe, expect, it } from 'bun:test';
import { DEFAULT_BOBOT_DIMENSI } from '../types';
import { aggregatePenilaian } from './agregasi';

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
});
