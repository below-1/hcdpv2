import type { HasilDimensi, JalurPengembangan } from '../types';

export function sub360Keterangan(totalScore: number | null, count: number = 8): string | null {
	if (totalScore === null || count === 0) return null;
	const avg = totalScore / count;
	if (avg <= 1) return 'Kurang';
	if (avg < 2) return 'Cukup';
	if (avg <= 3) return 'Baik';
	return 'Sangat Baik';
}

export function sub360Rekomendasi(keterangan: string | null): string | null {
	switch (keterangan) {
		case 'Sangat Baik':
			return 'pegawai menunjukkan kinerja kompetensi yang sangat unggul di semua aspek.';
		case 'Baik':
			return 'pegawai memiliki kompetensi memadai, dengan ruang kecil untuk perbaikan';
		case 'Cukup':
			return 'kompetensi pegawai cukup, tetapi membutuhkan pengembangan signifikan.';
		case 'Kurang':
			return 'pegawai kurang memenuhi standar kompetensi, perlu perbaikan besar.';
		default:
			return null;
	}
}

export function sub360SubResult(
	scores: Array<number | null>,
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan
): HasilDimensi {
	const validScores = scores.filter((s): s is number => s !== null);
	const totalSkor = scores.length > 0 && validScores.length === scores.length
		? validScores.reduce((a, b) => a + b, 0)
		: null;

	const autoKet = sub360Keterangan(totalSkor, scores.length || 8);
	const autoRekomendasi = sub360Rekomendasi(autoKet);

	return {
		totalSkor,
		keterangan: overrideKeterangan ?? autoKet,
		rekomendasi: overrideRekomendasi ?? autoRekomendasi,
		jalurPengembangan: {
			pendidikan: jalur?.pendidikan ?? null,
			klasikal: jalur?.klasikal ?? [],
			nonKlasikal: jalur?.nonKlasikal ?? []
		}
	};
}
