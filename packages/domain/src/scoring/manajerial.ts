import type { LabelManajerial } from '../enums';
import type { HasilDimensi, JalurPengembangan } from '../types';

export function compareManajerial(nilaiASN: number, nilaiStandard: number): LabelManajerial {
	if (nilaiASN > nilaiStandard) return 'Diatas Standar';
	if (nilaiASN === nilaiStandard) return 'Sesuai Standar';
	return 'Dibawah Standar';
}

export function manajerialNilai(label: LabelManajerial | 'something wrong' | null): number {
	switch (label) {
		case 'Diatas Standar':
			return 4;
		case 'Sesuai Standar':
			return 3;
		case 'Dibawah Standar':
			return 1;
		default:
			return 0;
	}
}

export function manajerialKeterangan(totalScore: number | null, count: number = 8): string | null {
	if (totalScore === null || count === 0) return null;
	const avg = totalScore / count;
	if (avg <= 1) return 'Tidak Sesuai';
	if (avg < 2) return 'Kurang Sesuai';
	if (avg <= 3) return 'Cukup Sesuai';
	return 'Sangat Sesuai';
}

export function manajerialRekomendasi(keterangan: string | null): string | null {
	switch (keterangan) {
		case 'Sangat Sesuai':
			return 'memiliki hampir semua kriteria dengan sangat baik, siap menduduki jabatan dengan sedikit atau tanpa pengembangan lebih lanjut.';
		case 'Sesuai':
			return 'Cukup memenuhi kriteria jabatan, tetapi masih memerlukan beberapa pengembangan atau pelatihan untuk memenuhi standar penuh.';
		case 'Cukup Sesuai':
			return 'memerlukan pengembangan yang signifikan di beberapa area utama agar bisa memenuhi standar jabatan yang diinginkan';
		case 'Kurang Sesuai':
		case 'Tidak Sesuai':
			return 'tidak memenuhi kriteria utama untuk jabatan dan memerlukan perbaikan substansial di banyak area untuk bisa diandalkan.';
		default:
			return null;
	}
}

export function manajerialSubResult(
	scores: Array<number | null>,
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan
): HasilDimensi {
	const validScores = scores.filter((s): s is number => s !== null);
	const totalSkor = scores.length > 0 && validScores.length === scores.length
		? validScores.reduce((a, b) => a + b, 0)
		: null;

	const autoKet = manajerialKeterangan(totalSkor, scores.length || 8);
	const autoRekomendasi = manajerialRekomendasi(autoKet);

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

