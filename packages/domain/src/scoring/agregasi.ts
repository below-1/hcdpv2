import type { BobotDimensi, HasilAgregasi, HasilDimensiAgregasi } from '../types';
import { normalizePredikatKinerja } from '../enums';
import type { KategoriPotensi, PredikatKinerja } from '../enums';

export interface AggregateInputItem {
	nilaiKonversi: number | null;
	maxPossibleNilai?: number;
	isEmptyDiklat?: boolean;
}

export interface AggregatePenilaianInput {
	bobot: BobotDimensi;
	bidang: AggregateInputItem[];
	manajerial: AggregateInputItem[];
	'360': AggregateInputItem[];
	diklat: AggregateInputItem[];
	syarat: AggregateInputItem[];
	potensi: {
		skor: number | null;
	};
}

function calcStandardDimension(
	items: AggregateInputItem[],
	defaultMaxPerItem: number,
	weight: number
): HasilDimensiAgregasi {
	const validItems = items.filter((item) => !item.isEmptyDiklat);
	const isComplete = validItems.length > 0 && validItems.every((item) => item.nilaiKonversi !== null);

	let achievableMax = 0;
	let totalNilai = 0;

	for (const item of validItems) {
		const maxVal = item.maxPossibleNilai ?? defaultMaxPerItem;
		achievableMax += maxVal;
		if (item.nilaiKonversi !== null) {
			totalNilai += item.nilaiKonversi;
		}
	}

	const normalized = achievableMax > 0 ? totalNilai / achievableMax : 0;
	const weightedScore = normalized * weight;

	return {
		achievableMax,
		totalNilai,
		normalized,
		weight,
		weightedScore,
		isComplete
	};
}

function calcPotensiDimension(skor: number | null, weight: number): HasilDimensiAgregasi {
	const isComplete = skor !== null;
	const achievableMax = 100;
	const totalNilai = skor ?? 0;
	const normalized = skor !== null ? Math.max(0, Math.min(100, skor)) / 100 : 0;
	const weightedScore = normalized * weight;

	return {
		achievableMax,
		totalNilai,
		normalized,
		weight,
		weightedScore,
		isComplete
	};
}

export function kategoriPotensiFromSkor(final: number | null): KategoriPotensi | null {
	if (final === null) return null;
	if (final < 26) return 'Potensial Rendah';
	if (final <= 39) return 'Potensial Menengah';
	return 'Potensial Tinggi';
}

const BOX_MATRIX: Record<KategoriPotensi, Record<PredikatKinerja, number>> = {
	'Potensial Rendah': { 'Perlu Perbaikan': 1, 'Sesuai Ekspektasi': 2, 'Diatas Ekspektasi': 4 },
	'Potensial Menengah': { 'Perlu Perbaikan': 3, 'Sesuai Ekspektasi': 5, 'Diatas Ekspektasi': 7 },
	'Potensial Tinggi': { 'Perlu Perbaikan': 6, 'Sesuai Ekspektasi': 8, 'Diatas Ekspektasi': 9 }
};

export function boxKategori(kategori: KategoriPotensi | null, predikatKinerja: string | null | undefined): number | null {
	if (kategori === null) return null;
	const predikat = normalizePredikatKinerja(predikatKinerja);
	if (predikat === null) return null;
	return BOX_MATRIX[kategori][predikat] ?? null;
}

export function aggregatePenilaian(input: AggregatePenilaianInput): HasilAgregasi {
	const { bobot } = input;

	const bidang = calcStandardDimension(input.bidang, 3, bobot.bidang);
	const manajerial = calcStandardDimension(input.manajerial, 4, bobot.manajerial);
	const v360 = calcStandardDimension(input['360'], 4, bobot['360']);
	const diklat = calcStandardDimension(input.diklat, 4, bobot.diklat);
	const syarat = calcStandardDimension(input.syarat, 0, bobot.syarat);
	const potensi = calcPotensiDimension(input.potensi.skor, bobot.potensi);

	const allComplete =
		bidang.isComplete &&
		manajerial.isComplete &&
		v360.isComplete &&
		diklat.isComplete &&
		syarat.isComplete &&
		potensi.isComplete;

	let final: number | null = null;
	if (allComplete) {
		const rawFinal =
			bidang.weightedScore +
			manajerial.weightedScore +
			v360.weightedScore +
			diklat.weightedScore +
			syarat.weightedScore +
			potensi.weightedScore;
		final = Math.round(rawFinal * 100) / 100;
	}

	const kategoriPotensi = kategoriPotensiFromSkor(final);

	return {
		final,
		kategoriPotensi,
		box: null,
		bobot,
		dimensi: {
			bidang,
			manajerial,
			'360': v360,
			diklat,
			syarat,
			potensi
		}
	};
}
