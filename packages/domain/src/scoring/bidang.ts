import { LEVEL_BIDANG_ORDER } from '../enums';
import type { LabelBidang, LevelBidang } from '../enums';

export function compareBidang(nilaiASN: LevelBidang, levelWajib: LevelBidang): LabelBidang {
	const selisih = LEVEL_BIDANG_ORDER.indexOf(nilaiASN) - LEVEL_BIDANG_ORDER.indexOf(levelWajib);
	if (selisih > 0) return 'Diatas Standar';
	if (selisih === 0) return 'Sesuai Standar';
	if (selisih === -1) return 'Dibawah Standar -1';
	if (selisih === -2) return 'Dibawah Standar -2';
	return 'Dibawah Standar -3';
}

export function bidangNilai(label: LabelBidang | 'something wrong' | null): number {
	switch (label) {
		case 'Diatas Standar':
			return 3;
		case 'Sesuai Standar':
			return 2.5;
		case 'Dibawah Standar -1':
			return 2;
		case 'Dibawah Standar -2':
			return 1.5;
		case 'Dibawah Standar -3':
			return 1;
		default:
			return 0;
	}
}

export function bidangDeskripsi(kompetensiId: string, label: LabelBidang | 'something wrong' | null): string | null {
	if (!label || label === 'something wrong') return null;

	const match = kompetensiId.match(/(\d+)$/);
	const key = match ? match[1] : kompetensiId;

	const isDiatas = label === 'Diatas Standar';
	const isSesuai = label === 'Sesuai Standar';

	switch (key) {
		case '1':
			if (isDiatas) return 'Memahami regulasi secara mendalam dan melebihi standar yang ditetapkan.';
			if (isSesuai) return 'Memahami regulasi secara memadai sesuai tuntutan jabatan.';
			return 'Tidak memahami atau minim penguasaan terhadap regulasi yang relevan.';
		case '2':
			if (isDiatas) return 'Mampu menggunakan TIK secara unggul dan berinovasi dalam pemanfaatannya.';
			if (isSesuai) return 'Mampu menggunakan TIK sesuai kebutuhan kerja sehari-hari.';
			return 'Tidak mampu atau minim kemampuan dalam menggunakan TIK untuk pekerjaan.';
		case '3':
			if (isDiatas) return 'Sangat terampil membuat konsep surat dengan kualitas yang sangat baik.';
			if (isSesuai) return 'Mampu membuat konsep surat sesuai ketentuan dengan tingkat kesalahan minimal.';
			return 'Tidak mampu atau sering membuat kesalahan dalam konsep surat atau tata naskah.';
		case '4':
			if (isDiatas) return 'Sangat terampil dalam menulis dengan gaya bahasa yang jelas dan profesional.';
			if (isSesuai) return 'Mampu menulis dengan baik sesuai kebutuhan pekerjaan.';
			return 'Kemampuan menulis terbatas atau sering mengalami kesalahan tata bahasa.';
		case '5':
			if (isDiatas) return 'Sangat cermat dan detail, hampir tidak pernah membuat kesalahan.';
			if (isSesuai) return 'Cukup cermat dalam pekerjaan, hanya sesekali membuat kesalahan kecil.';
			return 'Sering lalai atau kurang cermat dalam pekerjaan yang membutuhkan detail.';
		case '6':
			if (isDiatas) return 'Sangat rapi dalam semua aspek kerja, menciptakan lingkungan kerja yang nyaman.';
			if (isSesuai) return 'Cukup rapi dalam berpakaian dan administrasi sesuai kebutuhan pekerjaan.';
			return 'Kurang rapi dalam berpakaian, meja kerja berantakan, dan administrasi tidak tertata.';
		case '7':
			if (isDiatas) return 'Sepenuhnya mandiri dalam melaksanakan pekerjaan dengan kualitas tinggi.';
			if (isSesuai) return 'Mampu bekerja mandiri dengan sedikit supervisi.';
			return 'Membutuhkan arahan atau supervisi terus-menerus dalam menyelesaikan tugas.';
		case '8':
			if (isDiatas) return 'Sangat terampil dalam multitasking tanpa mengurangi kualitas pekerjaan.';
			if (isSesuai) return 'Cukup mampu mengelola beberapa tugas dengan efisien.';
			return 'Kesulitan dalam mengelola banyak tugas sekaligus dan sering membuat kesalahan.';
		default:
			return null;
	}
}
