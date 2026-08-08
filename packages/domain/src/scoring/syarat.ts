import { asnPangkatIndex, jenjangIndex, KATEGORI_NILAI_SKP_ORDER, normalizeKategoriNilaiSKP, pangkatIndex } from '../enums';
import type { ItemSyarat, KategoriNilaiSKP, SkalaSyarat, SkalaSyaratPredikat, SkalaSyaratRank } from '../enums';
import type { HasilDimensi, JalurPengembangan } from '../types';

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

export function syaratDeskripsi(item: ItemSyarat, skala: SkalaSyarat | null): string | null {
	if (!skala || skala === 'something wrong') return null;

	switch (item) {
		case 'pengalaman':
			if (skala === 'Sesuai') return 'Pengalaman mendukung langsung tugas jabatan secara spesifik.';
			if (skala === 'Relevan') return 'Pengalaman mendukung sebagian besar tugas, tetapi tidak spesifik.';
			return 'Pengalaman tidak mendukung tugas jabatan.';
		case 'pangkat':
			if (skala === 'Lebih Tinggi') return 'Pangkat lebih tinggi dari standar jabatan, menunjukkan kompetensi tambahan.';
			if (skala === 'Sesuai') return 'Pangkat memenuhi syarat untuk jabatan yang diemban.';
			return 'Pangkat di bawah standar minimal, memerlukan promosi atau pengembangan.';
		case 'jenjangPendidikan':
			if (skala === 'Lebih Tinggi') return 'Pendidikan di atas standar minimal, memberikan nilai tambah kompetitif.';
			if (skala === 'Sesuai') return 'Pendidikan memenuhi standar minimal.';
			return 'Pendidikan di bawah standar, memerlukan pengembangan.';
		case 'bidangIlmu':
			if (skala === 'Sesuai') return 'Bidang ilmu sangat mendukung tugas dan tanggung jawab jabatan.';
			if (skala === 'Relevan') return 'Bidang ilmu mendukung sebagian besar tugas, tetapi tidak sepenuhnya spesifik.';
			return 'Bidang ilmu tidak mendukung kebutuhan tugas jabatan.';
		case 'predikatSKP':
			if (skala === 'Diatas Standar')
				return 'Pegawai dengan kategori ini memiliki nilai SKP ≥ 90, yang mencerminkan kinerja sangat memuaskan. Mereka menunjukkan dedikasi tinggi, produktivitas optimal, dan konsistensi dalam pencapaian target. Hasil kerja mereka menjadi teladan bagi rekan kerja dan mendukung pencapaian tujuan organisasi secara signifikan.';
			if (skala === 'Sesuai Standar')
				return 'Pegawai dalam kategori ini memiliki nilai SKP 76–89, yang menunjukkan kinerja yang baik. Mereka mampu menyelesaikan tugas dengan hasil yang memadai dan memenuhi sebagian besar ekspektasi. Meskipun demikian, masih terdapat ruang untuk perbaikan, terutama dalam aspek tertentu yang bisa ditingkatkan untuk mencapai level yang lebih tinggi.';
			return 'Pegawai dengan kategori ini memiliki nilai SKP ≤ 75, yang mencerminkan kinerja yang belum memadai. Mereka mengalami kesulitan dalam memenuhi target atau standar kerja yang ditetapkan. Perlu adanya pendampingan, pelatihan, atau motivasi tambahan untuk membantu mereka memperbaiki kinerja agar dapat berkontribusi lebih baik bagi organisasi.';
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

export function syaratKeterangan(totalScore: number | null): string | null {
	if (totalScore === null) return null;
	if (totalScore <= 60) return 'Tidak Sesuai';
	if (totalScore < 76) return 'Kurang Sesuai';
	if (totalScore <= 100) return 'Cukup Sesuai';
	return 'Sangat Sesuai';
}

export function syaratRekomendasi(keterangan: string | null): string | null {
	switch (keterangan) {
		case 'Sangat Sesuai':
			return 'dinilai sangat unggul dalam memenuhi seluruh kriteria yang ditetapkan untuk jabatan. Ia menunjukkan kompetensi, pengalaman, dan kualifikasi yang tepat, sehingga dianggap siap menduduki jabatan tanpa memerlukan pengembangan tambahan.';
		case 'Cukup Sesuai':
			return 'dinilai cukup memenuhi kriteria untuk jabatan yang dimaksud. Ia memiliki dasar kompetensi yang baik, namun terdapat beberapa aspek yang membutuhkan pengembangan kecil agar dapat beradaptasi secara optimal dalam posisi tersebut.';
		case 'Kurang Sesuai':
			return 'dinilai belum memenuhi standar yang diperlukan untuk jabatan. Ia menunjukkan adanya potensi, tetapi membutuhkan pengembangan besar dalam hal keterampilan, pengalaman, atau kualifikasi untuk dapat memenuhi tuntutan jabatan secara efektif.';
		case 'Tidak Sesuai':
			return 'dinilai tidak memenuhi kriteria utama yang diperlukan untuk jabatan. Kinerja, pengalaman, atau kualifikasi mereka berada di bawah standar minimum, sehingga dianggap tidak siap untuk menduduki posisi tersebut.';
		default:
			return null;
	}
}

export function syaratSubResult(
	scores: Array<number | null>,
	overrideKeterangan?: string | null,
	overrideRekomendasi?: string | null,
	jalur?: JalurPengembangan
): HasilDimensi {
	const validScores = scores.filter((s): s is number => s !== null);
	const totalSkor = scores.length > 0 && validScores.length === scores.length
		? validScores.reduce((a, b) => a + b, 0)
		: null;

	const autoKet = syaratKeterangan(totalSkor);
	const autoRekomendasi = syaratRekomendasi(autoKet);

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
