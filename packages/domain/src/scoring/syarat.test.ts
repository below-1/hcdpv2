import { describe, expect, test } from 'bun:test';
import { jenjangIndex, pangkatIndex, asnPangkatIndex } from '../enums';
import {
	compareAsnPangkat,
	compareJenjang,
	comparePangkat,
	comparePredikatSKP,
	rankGolonganRuang,
	rankPendidikan,
	syaratDeskripsi,
	syaratKeterangan,
	syaratNilai,
	syaratRekomendasi,
	syaratSubResult
} from './syarat';

describe('syarat', () => {
	test('converts manual items (pengalaman, bidangIlmu) 25/15/5 with lowest on else', () => {
		expect(syaratNilai('pengalaman', 'Sesuai')).toBe(25);
		expect(syaratNilai('pengalaman', 'Relevan')).toBe(15);
		expect(syaratNilai('pengalaman', 'Tidak Sesuai')).toBe(5);
		expect(syaratNilai('pengalaman', 'something wrong')).toBe(5);
		expect(syaratNilai('pengalaman', null)).toBe(5);
		expect(syaratNilai('bidangIlmu', 'Sesuai')).toBe(25);
		expect(syaratNilai('bidangIlmu', null)).toBe(5);
	});

	test('converts pangkat 30/20/10', () => {
		expect(syaratNilai('pangkat', 'Lebih Tinggi')).toBe(30);
		expect(syaratNilai('pangkat', 'Sesuai')).toBe(20);
		expect(syaratNilai('pangkat', 'Lebih Rendah')).toBe(10);
		expect(syaratNilai('pangkat', 'something wrong')).toBe(10);
		expect(syaratNilai('pangkat', null)).toBe(10);
	});

	test('converts jenjangPendidikan 20/15/10', () => {
		expect(syaratNilai('jenjangPendidikan', 'Lebih Tinggi')).toBe(20);
		expect(syaratNilai('jenjangPendidikan', 'Sesuai')).toBe(15);
		expect(syaratNilai('jenjangPendidikan', 'Lebih Rendah')).toBe(10);
		expect(syaratNilai('jenjangPendidikan', null)).toBe(10);
	});

	test('converts predikatSKP 30/20/10', () => {
		expect(syaratNilai('predikatSKP', 'Diatas Standar')).toBe(30);
		expect(syaratNilai('predikatSKP', 'Sesuai Standar')).toBe(20);
		expect(syaratNilai('predikatSKP', 'Dibawah Standar')).toBe(10);
		expect(syaratNilai('predikatSKP', 'something wrong')).toBe(10);
		expect(syaratNilai('predikatSKP', null)).toBe(10);
	});

	test('rankGolonganRuang orders golongan correctly', () => {
		expect(rankGolonganRuang('Ia')).toBe(0);
		expect(rankGolonganRuang('IIb')).toBe(5);
		expect(rankGolonganRuang('IIIa')).toBe(8);
		expect(rankGolonganRuang('III/b')).toBe(9);
		expect(rankGolonganRuang('IVd')).toBe(15);
		expect(rankGolonganRuang('X')).toBeNull();
		expect(rankGolonganRuang(null)).toBeNull();
	});

	test('comparePangkat produces correct labels incl. unknown', () => {
		expect(comparePangkat('IIIa', 'IIIa')).toBe('Sesuai');
		expect(comparePangkat('IIIb', 'IIIa')).toBe('Lebih Tinggi');
		expect(comparePangkat('IIa', 'IIIa')).toBe('Lebih Rendah');
		expect(comparePangkat('X', 'IIIa')).toBe('something wrong');
		expect(comparePangkat('IIIa', 'X')).toBe('something wrong');
	});

	test('pangkatIndex resolves golongan or nama to the ordered enum index', () => {
		expect(pangkatIndex('Ia')).toBe(0);
		expect(pangkatIndex('Juru Muda')).toBe(0);
		expect(pangkatIndex('Penata Muda')).toBe(7);
		expect(pangkatIndex('Penata Muda Tingkat I')).toBe(8);
		expect(pangkatIndex('IIIa')).toBe(8);
		expect(pangkatIndex('III/b')).toBe(9);
		expect(pangkatIndex('IVd')).toBe(15);
		expect(pangkatIndex('Pembina Utama')).toBe(15);
		expect(pangkatIndex('X')).toBeNull();
		expect(pangkatIndex(null)).toBeNull();
		expect(pangkatIndex('Bukan Pangkat')).toBeNull();
	});

	test('pangkatIndex tolerates common input variations', () => {
		expect(pangkatIndex('penata muda')).toBe(7);
		expect(pangkatIndex('  Penata   Muda  ')).toBe(7);
		expect(pangkatIndex('Penata Muda Tk.I')).toBe(8);
		expect(pangkatIndex('Penata Muda Tk. I')).toBe(8);
		expect(pangkatIndex('Penata Muda I')).toBe(8);
		expect(pangkatIndex('III a')).toBe(8);
		expect(pangkatIndex('iii/a')).toBe(8);
	});

	test('asnPangkatIndex prefers golongan then falls back to nama', () => {
		expect(asnPangkatIndex({ pangkat: 'Penata Muda', golonganRuang: 'IId' })).toBe(7);
		expect(asnPangkatIndex({ pangkat: 'Penata Muda', golonganRuang: 'IIIa' })).toBe(8);
		expect(asnPangkatIndex({ pangkat: 'Penata Muda', golonganRuang: 'X' })).toBe(7);
		expect(asnPangkatIndex({ pangkat: 'Penata Muda', golonganRuang: null })).toBe(7);
		expect(asnPangkatIndex({ pangkat: null, golonganRuang: null })).toBeNull();
		expect(asnPangkatIndex({ pangkat: 'Bukan Pangkat', golonganRuang: 'X' })).toBeNull();
	});

	test('compareAsnPangkat compares the ASN pair against the standard syarat', () => {
		const asn = { pangkat: 'Penata Muda', golonganRuang: 'IId' };
		expect(compareAsnPangkat(asn, 'Penata Muda')).toBe('Sesuai');
		expect(compareAsnPangkat(asn, 'IIIa')).toBe('Lebih Rendah');
		expect(compareAsnPangkat({ pangkat: 'Penata Muda', golonganRuang: 'IIIa' }, 'Penata Muda')).toBe('Lebih Tinggi');
		expect(compareAsnPangkat({ pangkat: null, golonganRuang: 'X' }, 'Penata Muda')).toBe('something wrong');
	});

	test('rankPendidikan orders jenjang correctly', () => {
		expect(rankPendidikan('SD')).toBe(0);
		expect(rankPendidikan('SMP')).toBe(1);
		expect(rankPendidikan('SMA')).toBe(2);
		expect(rankPendidikan('SLTA/D1/D2/D3')).toBe(2);
		expect(rankPendidikan('D1')).toBe(3);
		expect(rankPendidikan('S1/D4')).toBe(6);
		expect(rankPendidikan('S2')).toBe(7);
		expect(rankPendidikan('S3')).toBe(8);
		expect(rankPendidikan('TK')).toBeNull();
	});

	test('jenjangIndex resolves the full ladder with aliases and minimum requirement', () => {
		expect(jenjangIndex('SD')).toBe(0);
		expect(jenjangIndex('SDLB')).toBe(0);
		expect(jenjangIndex('SEKOLAH DASAR')).toBe(0);
		expect(jenjangIndex('SLTP')).toBe(1);
		expect(jenjangIndex('SMP')).toBe(1);
		expect(jenjangIndex('MTs')).toBe(1);
		expect(jenjangIndex('SLTA')).toBe(2);
		expect(jenjangIndex('SMA')).toBe(2);
		expect(jenjangIndex('SMK')).toBe(2);
		expect(jenjangIndex('MA')).toBe(2);
		expect(jenjangIndex('D1')).toBe(3);
		expect(jenjangIndex('D2')).toBe(4);
		expect(jenjangIndex('D3')).toBe(5);
		expect(jenjangIndex('S1')).toBe(6);
		expect(jenjangIndex('D4')).toBe(6);
		expect(jenjangIndex('SARJANA')).toBe(6);
		expect(jenjangIndex('S2')).toBe(7);
		expect(jenjangIndex('MAGISTER')).toBe(7);
		expect(jenjangIndex('S3')).toBe(8);
		expect(jenjangIndex('DOKTOR')).toBe(8);
	});

	test('jenjangIndex treats compound requirements as their lowest level and unknown as null', () => {
		expect(jenjangIndex('SLTA/D1/D2/D3')).toBe(2);
		expect(jenjangIndex('S1/D4')).toBe(6);
		expect(jenjangIndex('D4/S1')).toBe(6);
		expect(jenjangIndex('SMA Sederajat')).toBe(2);
		expect(jenjangIndex('MADRASAH ALIYAH')).toBe(2);
		expect(jenjangIndex('TK')).toBeNull();
		expect(jenjangIndex(null)).toBeNull();
		expect(jenjangIndex('Bukan Jenjang')).toBeNull();
	});

	test('compareJenjang treats D4 and S1 as equivalent', () => {
		expect(compareJenjang('D4', 'S1')).toBe('Sesuai');
		expect(compareJenjang('S1', 'S1/D4')).toBe('Sesuai');
		expect(compareJenjang('D3', 'S1')).toBe('Lebih Rendah');
		expect(compareJenjang('S2', 'S1/D4')).toBe('Lebih Tinggi');
	});

	test('compareJenjang produces correct labels incl. unknown', () => {
		expect(compareJenjang('S2', 'S1/D4')).toBe('Lebih Tinggi');
		expect(compareJenjang('S1/D4', 'S1/D4')).toBe('Sesuai');
		expect(compareJenjang('SMA', 'S1/D4')).toBe('Lebih Rendah');
		expect(compareJenjang('TK', 'S1/D4')).toBe('something wrong');
	});

	test('comparePredikatSKP uses kategoriNilaiSKP order', () => {
		expect(comparePredikatSKP('Sangat Baik', 'Baik')).toBe('Diatas Standar');
		expect(comparePredikatSKP('Baik', 'Baik')).toBe('Sesuai Standar');
		expect(comparePredikatSKP('Butuh Perbaikan', 'Baik')).toBe('Dibawah Standar');
		expect(comparePredikatSKP('Baik', 'Baik')).toBe('Sesuai Standar');
		expect(comparePredikatSKP('Baik', 'sesuatu')).toBe('something wrong');
		expect(comparePredikatSKP(null, 'Baik')).toBe('something wrong');
	});

	test('Example A sums to 120', () => {
		const total =
			syaratNilai('pengalaman', 'Sesuai') +
			syaratNilai('pangkat', 'Sesuai') +
			syaratNilai('jenjangPendidikan', 'Lebih Tinggi') +
			syaratNilai('bidangIlmu', 'Sesuai') +
			syaratNilai('predikatSKP', 'Diatas Standar');
		expect(total).toBe(120);
	});

	test('Example B sums to 40', () => {
		const total =
			syaratNilai('pengalaman', null) +
			syaratNilai('pangkat', 'Lebih Rendah') +
			syaratNilai('jenjangPendidikan', 'Lebih Rendah') +
			syaratNilai('bidangIlmu', 'something wrong') +
			syaratNilai('predikatSKP', 'Dibawah Standar');
		expect(total).toBe(40);
	});

	test('syaratDeskripsi returns correct description per item and skala', () => {
		expect(syaratDeskripsi('pengalaman', null)).toBeNull();
		expect(syaratDeskripsi('pengalaman', 'something wrong')).toBeNull();
		expect(syaratDeskripsi('pengalaman', 'Sesuai')).toBe('Pengalaman mendukung langsung tugas jabatan secara spesifik.');
		expect(syaratDeskripsi('pengalaman', 'Relevan')).toBe('Pengalaman mendukung sebagian besar tugas, tetapi tidak spesifik.');
		expect(syaratDeskripsi('pengalaman', 'Tidak Sesuai')).toBe('Pengalaman tidak mendukung tugas jabatan.');

		expect(syaratDeskripsi('pangkat', 'Lebih Tinggi')).toBe('Pangkat lebih tinggi dari standar jabatan, menunjukkan kompetensi tambahan.');
		expect(syaratDeskripsi('pangkat', 'Sesuai')).toBe('Pangkat memenuhi syarat untuk jabatan yang diemban.');
		expect(syaratDeskripsi('pangkat', 'Lebih Rendah')).toBe('Pangkat di bawah standar minimal, memerlukan promosi atau pengembangan.');

		expect(syaratDeskripsi('jenjangPendidikan', 'Lebih Tinggi')).toBe('Pendidikan di atas standar minimal, memberikan nilai tambah kompetitif.');
		expect(syaratDeskripsi('jenjangPendidikan', 'Sesuai')).toBe('Pendidikan memenuhi standar minimal.');
		expect(syaratDeskripsi('jenjangPendidikan', 'Lebih Rendah')).toBe('Pendidikan di bawah standar, memerlukan pengembangan.');

		expect(syaratDeskripsi('bidangIlmu', 'Sesuai')).toBe('Bidang ilmu sangat mendukung tugas dan tanggung jawab jabatan.');
		expect(syaratDeskripsi('bidangIlmu', 'Relevan')).toBe('Bidang ilmu mendukung sebagian besar tugas, tetapi tidak sepenuhnya spesifik.');
		expect(syaratDeskripsi('bidangIlmu', 'Tidak Sesuai')).toBe('Bidang ilmu tidak mendukung kebutuhan tugas jabatan.');

		expect(syaratDeskripsi('predikatSKP', 'Diatas Standar')).toContain('SKP ≥ 90');
		expect(syaratDeskripsi('predikatSKP', 'Sesuai Standar')).toContain('76–89');
		expect(syaratDeskripsi('predikatSKP', 'Dibawah Standar')).toContain('SKP ≤ 75');
	});

	test('syaratKeterangan follows total score thresholds', () => {
		expect(syaratKeterangan(null)).toBeNull();
		expect(syaratKeterangan(0)).toBe('Tidak Sesuai');
		expect(syaratKeterangan(60)).toBe('Tidak Sesuai');
		expect(syaratKeterangan(61)).toBe('Kurang Sesuai');
		expect(syaratKeterangan(75)).toBe('Kurang Sesuai');
		expect(syaratKeterangan(76)).toBe('Cukup Sesuai');
		expect(syaratKeterangan(100)).toBe('Cukup Sesuai');
		expect(syaratKeterangan(101)).toBe('Sangat Sesuai');
		expect(syaratKeterangan(120)).toBe('Sangat Sesuai');
	});

	test('syaratRekomendasi returns text per keterangan', () => {
		expect(syaratRekomendasi('Sangat Sesuai')).toBe('dinilai sangat unggul dalam memenuhi seluruh kriteria yang ditetapkan untuk jabatan. Ia menunjukkan kompetensi, pengalaman, dan kualifikasi yang tepat, sehingga dianggap siap menduduki jabatan tanpa memerlukan pengembangan tambahan.');
		expect(syaratRekomendasi('Cukup Sesuai')).toContain('dasar kompetensi yang baik');
		expect(syaratRekomendasi('Kurang Sesuai')).toContain('membutuhkan pengembangan besar');
		expect(syaratRekomendasi('Tidak Sesuai')).toContain('tidak memenuhi kriteria utama');
		expect(syaratRekomendasi(null)).toBeNull();
	});

	test('syaratSubResult calculates total score and default/override result', () => {
		const result = syaratSubResult([25, 20, 20, 25, 30]);
		expect(result.totalSkor).toBe(120);
		expect(result.keterangan).toBe('Sangat Sesuai');
		expect(result.rekomendasi).toContain('sangat unggul');

		const rendah = syaratSubResult([5, 10, 10, 5, 10]);
		expect(rendah.totalSkor).toBe(40);
		expect(rendah.keterangan).toBe('Tidak Sesuai');
		expect(rendah.rekomendasi).toContain('tidak memenuhi kriteria utama');

		const overrideResult = syaratSubResult([25, 20, 20, 25, 30], 'Cukup Sesuai', 'Custom Rec');
		expect(overrideResult.keterangan).toBe('Cukup Sesuai');
		expect(overrideResult.rekomendasi).toBe('Custom Rec');
	});
});
