import type { JenisDiklat, SkalaDiklat } from '../enums';
import type { HasilDimensi, JalurPengembangan } from '../types';

export function diklatNilai(skala: SkalaDiklat | null): number {
	switch (skala) {
		case 'Sesuai':
			return 4;
		case 'Relevan':
			return 3;
		case 'Tidak Sesuai':
			return 1;
		case 'something wrong':
			return 1;
		default:
			return 0;
	}
}

export function diklatDeskripsi(jenis: JenisDiklat, skala: SkalaDiklat | null): string | null {
	if (!skala || skala === 'something wrong' || skala === 'empty') return null;

	if (jenis === 'teknis') {
		switch (skala) {
			case 'Sesuai':
				return 'Diklat teknis yang sepenuhnya mendukung keterampilan praktis yang dibutuhkan oleh pegawai untuk melaksanakan tugas mereka dalam jabatan yang diemban.';
			case 'Relevan':
				return 'Diklat teknis yang memberikan pengetahuan atau keterampilan yang berguna, meskipun tidak sepenuhnya langsung berhubungan dengan tugas utama jabatan.';
			case 'Tidak Sesuai':
				return 'Diklat teknis yang tidak memiliki keterkaitan langsung dengan keahlian atau pekerjaan yang dibutuhkan dalam jabatan pegawai.';
			default:
				return null;
		}
	}

	if (jenis === 'manajerial') {
		switch (skala) {
			case 'Sesuai':
				return 'Diklat manajerial yang sangat relevan dan mendukung pengembangan keterampilan manajerial seperti kepemimpinan, perencanaan, dan pengambilan keputusan yang diperlukan dalam jabatan.';
			case 'Relevan':
				return 'Diklat manajerial yang bermanfaat, meskipun tidak sepenuhnya langsung berhubungan dengan tugas atau peran manajerial yang diemban.';
			case 'Tidak Sesuai':
				return 'Diklat manajerial yang tidak mendukung pengembangan keterampilan kepemimpinan dan manajerial dalam jabatan yang diemban.';
			default:
				return null;
		}
	}

	if (jenis === 'fungsional') {
		switch (skala) {
			case 'Sesuai':
				return 'Diklat fungsional yang sangat sesuai dan mendukung tugas spesifik yang dijalankan dalam jabatan pegawai. Pelatihan ini membantu pengembangan keterampilan yang relevan dengan bidang pekerjaan.';
			case 'Relevan':
				return 'Diklat fungsional yang masih memberikan kontribusi positif meskipun tidak sepenuhnya berfokus pada tugas pokok yang diemban pegawai.';
			case 'Tidak Sesuai':
				return 'Diklat fungsional yang tidak terkait langsung dengan pekerjaan yang diemban, sehingga tidak memberikan kontribusi berarti bagi pengembangan kompetensi pegawai dalam bidang fungsional.';
			default:
				return null;
		}
	}

	return null;
}

export function diklatKeterangan(totalScore: number | null): string | null {
	if (totalScore === null) return null;
	if (totalScore >= 7) return 'Sangat Baik';
	if (totalScore >= 4) return 'Baik';
	return 'Kurang';
}

export function diklatRekomendasi(keterangan: string | null): string | null {
	switch (keterangan) {
		case 'Sangat Baik':
			return 'Pegawai menunjukkan kompetensi unggul dari semua diklat.';
		case 'Baik':
			return 'Pegawai cukup kompeten, ada beberapa kekurangan kecil.';
		case 'Kurang':
			return 'Pegawai tidak memenuhi kebutuhan kompetensi.';
		default:
			return null;
	}
}

export function diklatSubResult(
	scores: Array<number | null>,
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan
): HasilDimensi {
	const validScores = scores.filter((s): s is number => s !== null);
	const totalSkor = scores.length > 0 && validScores.length === scores.length
		? validScores.reduce((a, b) => a + b, 0)
		: null;

	const autoKet = diklatKeterangan(totalSkor);
	const autoRekomendasi = diklatRekomendasi(autoKet);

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

