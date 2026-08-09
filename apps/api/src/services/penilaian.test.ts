import { describe, expect, test } from 'bun:test';
import { compareBidang, compareManajerial } from '@hcdp/domain';
import { createSeed } from '../seed';
import { createMemoryRepositories } from '../infra/memory';
import type { Repositories } from '../boundary/ports';
import type { SavePenilaian } from '@hcdp/contract';
import { penilaianService } from './penilaian';
import { penugasanService } from './penugasan';
import { sesiService } from './sesi';

function makeRepos(): Repositories {
	return createMemoryRepositories(createSeed().db);
}

function fullSave(): SavePenilaian {
	return {
		kompetensi: [
			{ kompetensiId: 'k-bidang-1', kategori: 'bidang', skor: null, label: 'something wrong', alasan: 'tidak dapat dinilai' },
			{ kompetensiId: 'k-bidang-2', kategori: 'bidang', skor: null, label: 'something wrong', alasan: 'tidak dapat dinilai' },
			{ kompetensiId: 'k-bidang-3', kategori: 'bidang', skor: 'CUKUP', label: null },
			{ kompetensiId: 'k-bidang-4', kategori: 'bidang', skor: 'KURANG', label: null },
			{ kompetensiId: 'k-bidang-5', kategori: 'bidang', skor: 'BAIK SEKALI', label: null },
			{ kompetensiId: 'k-bidang-6', kategori: 'bidang', skor: 'CUKUP', label: null },
			{ kompetensiId: 'k-bidang-7', kategori: 'bidang', skor: 'CUKUP', label: null },
			{ kompetensiId: 'k-bidang-8', kategori: 'bidang', skor: 'KURANG', label: null },
			{ kompetensiId: 'k-manajerial-1', kategori: 'manajerial', skor: 5, label: null },
			{ kompetensiId: 'k-manajerial-2', kategori: 'manajerial', skor: 4, label: null },
			{ kompetensiId: 'k-manajerial-3', kategori: 'manajerial', skor: 3, label: null },
			{ kompetensiId: 'k-manajerial-4', kategori: 'manajerial', skor: null, label: 'something wrong', alasan: 'data tidak sah' },
			{ kompetensiId: 'k-manajerial-5', kategori: 'manajerial', skor: 5, label: null },
			{ kompetensiId: 'k-manajerial-6', kategori: 'manajerial', skor: 4, label: 'Diatas Standar' },
			{ kompetensiId: 'k-manajerial-7', kategori: 'manajerial', skor: 3, label: null },
			{ kompetensiId: 'k-manajerial-8', kategori: 'manajerial', skor: 4, label: null },
			{ kompetensiId: 'k-360-1', kategori: '360', skor: 5, label: null },
			{ kompetensiId: 'k-360-2', kategori: '360', skor: 4, label: null },
			{ kompetensiId: 'k-360-3', kategori: '360', skor: 3, label: null },
			{ kompetensiId: 'k-360-4', kategori: '360', skor: null, label: 'something wrong', alasan: 'data tidak sah' },
			{ kompetensiId: 'k-360-5', kategori: '360', skor: 5, label: null },
			{ kompetensiId: 'k-360-6', kategori: '360', skor: 4, label: 'Diatas Standar' },
			{ kompetensiId: 'k-360-7', kategori: '360', skor: 3, label: null },
			{ kompetensiId: 'k-360-8', kategori: '360', skor: 4, label: null }
		],
		diklat: [
			{ jenis: 'teknis', skalaNilai: 'Relevan', catatan: null },
			{ jenis: 'manajerial', skalaNilai: 'Sesuai', catatan: null },
			{ jenis: 'fungsional', skalaNilai: null, catatan: null }
		],
		syarat: [
			{ item: 'pengalaman', skalaNilai: 'Sesuai', catatan: null },
			{ item: 'pangkat', skalaNilai: 'Sesuai', catatan: null },
			{ item: 'jenjangPendidikan', skalaNilai: 'Lebih Tinggi', catatan: null },
			{ item: 'bidangIlmu', skalaNilai: 'Sesuai', catatan: null },
			{ item: 'predikatSKP', skalaNilai: null, catatan: null }
		]
	};
}

function sum(rows: Array<{ nilaiKonversi: number | null }>): number {
	return rows.reduce((acc, r) => acc + (r.nilaiKonversi ?? 0), 0);
}

async function freshAktifSesi(repos: Repositories): Promise<string> {
	const sesi = sesiService(repos);
	const created = await sesi.create({ nama: `Sesi Test ${crypto.randomUUID().slice(0, 8)}`, periode: '2026' });
	return (await sesi.setStatus(created.id, 'aktif')).id;
}

async function freshPenugasan(repos: Repositories): Promise<{ penugasanId: string; sesiId: string }> {
	const sesiId = await freshAktifSesi(repos);
	const p = await penugasanService(repos).create({ sesiId, asnId: 'a-1', penilaiId: 'u-1' });
	return { penugasanId: p.id, sesiId };
}

describe('penilaian service', () => {
	test('recompute is consistent with @hcdp/domain and subtotals match §4.12.3', async () => {
		const repos = makeRepos();
		const penilaian = penilaianService(repos);
		const { penugasanId: id } = await freshPenugasan(repos);

		await penilaian.saveDraft(id, fullSave());

		const rowsK = await repos.penilaian.listKompetensi(id);
		expect(sum(rowsK.filter((r) => r.kategori === 'bidang'))).toBe(15);
		expect(sum(rowsK.filter((r) => r.kategori === 'manajerial'))).toBe(20);
		expect(sum(rowsK.filter((r) => r.kategori === '360'))).toBe(20);

		const b3 = rowsK.find((r) => r.kompetensiId === 'k-bidang-3');
		expect(b3?.label).toBe(compareBidang('CUKUP', 'BAIK'));
		expect(b3?.deskripsi).toBe('Tidak mampu atau sering membuat kesalahan dalam konsep surat atau tata naskah.');
		const b5 = rowsK.find((r) => r.kompetensiId === 'k-bidang-5');
		expect(b5?.label).toBe(compareBidang('BAIK SEKALI', 'CUKUP'));
		expect(b5?.deskripsi).toBe('Sangat cermat dan detail, hampir tidak pernah membuat kesalahan.');
		const m1 = rowsK.find((r) => r.kompetensiId === 'k-manajerial-1');
		expect(m1?.label).toBe(compareManajerial(5, 4));
		expect(m1?.deskripsi).toBeNull();
		const sw = rowsK.find((r) => r.kompetensiId === 'k-manajerial-4');
		expect(sw?.label).toBe('something wrong');
		expect(sw?.nilaiKonversi).toBe(0);

		const rowsD = await repos.penilaian.listDiklat(id);
		expect(sum(rowsD)).toBe(7);
		const teknis = rowsD.find((r) => r.jenis === 'teknis');
		expect(teknis?.deskripsi).toContain('memberikan pengetahuan atau keterampilan yang berguna');
		const fungsional = rowsD.find((r) => r.jenis === 'fungsional');
		expect(fungsional?.skalaNilai).toBe('empty');
		expect(fungsional?.nilaiKonversi).toBe(0);
		expect(fungsional?.deskripsi).toBeNull();

		const ctx = await penilaian.buildContext(id);
		const ctxTeknis = ctx.nilai.diklat.find((d) => d.jenis === 'teknis');
		expect(ctxTeknis?.deskripsi).toContain('memberikan pengetahuan atau keterampilan yang berguna');
		expect(ctx.hasilDimensi?.diklat?.totalSkor).toBe(7);
		expect(ctx.hasilDimensi?.diklat?.keterangan).toBe('Sangat Baik');
		expect(ctx.hasilDimensi?.diklat?.rekomendasi).toBe('Pegawai menunjukkan kompetensi unggul dari semua diklat.');
		expect(ctx.hasilDimensi?.syarat?.totalSkor).toBe(120);
		expect(ctx.hasilDimensi?.syarat?.keterangan).toBe('Sangat Sesuai');
		expect(ctx.hasilDimensi?.syarat?.rekomendasi).toContain('sangat unggul');
		const ctxPengalaman = ctx.nilai.syarat.find((s) => s.item === 'pengalaman');
		expect(ctxPengalaman?.deskripsi).toBe('Pengalaman mendukung langsung tugas jabatan secara spesifik.');

		const rowsS = await repos.penilaian.listSyarat(id);
		expect(sum(rowsS)).toBe(120);
		const predikat = rowsS.find((r) => r.item === 'predikatSKP');
		expect(predikat?.skalaNilai).toBe('Diatas Standar');
		expect(predikat?.nilaiKonversi).toBe(30);
		expect(predikat?.deskripsi).toContain('nilai SKP ≥ 90');
		const pengalaman = rowsS.find((r) => r.item === 'pengalaman');
		expect(pengalaman?.deskripsi).toBe('Pengalaman mendukung langsung tugas jabatan secara spesifik.');
	});

	test('blocks assignment for ASN without an active standar (BLOCKED + jabatanId)', async () => {
		const repos = makeRepos();
		const penugasan = penugasanService(repos);
		const sesiId = await freshAktifSesi(repos);
		let error: unknown;
		try {
			await penugasan.create({ sesiId, asnId: 'a-4', penilaiId: 'u-1' });
		} catch (e) {
			error = e;
		}
		expect(error).toBeDefined();
		const err = error as { code: string; details: { jabatanId: string } };
		expect(err.code).toBe('BLOCKED');
		expect(err.details.jabatanId).toBe('j-99');
	});

	test('enforces 1 ASN : 1 penilai within a sesi (CONFLICT)', async () => {
		const repos = makeRepos();
		const penugasan = penugasanService(repos);
		const sesiId = await freshAktifSesi(repos);
		await penugasan.create({ sesiId, asnId: 'a-1', penilaiId: 'u-1' });
		let error: unknown;
		try {
			await penugasan.create({ sesiId, asnId: 'a-1', penilaiId: 'u-2' });
		} catch (e) {
			error = e;
		}
		expect((error as { code: string }).code).toBe('CONFLICT');
	});

	test('syarat auto labels derive from the frozen ASN snapshot, not live ASN', async () => {
		const repos = makeRepos();
		const sesi = sesiService(repos);
		const penugasan = penugasanService(repos);
		const penilaian = penilaianService(repos);

		const sesiBaru = await sesi.create({ nama: 'Sesi Snapshot', periode: '2026' });
		const p = await penugasan.create({ sesiId: sesiBaru.id, asnId: 'a-1', penilaiId: 'u-1' });
		expect(p.asnSnapshot.kategoriNilaiSKP).toBe('Sangat Baik');
		expect(p.asnSnapshot.golonganRuang).toBe('IId');
		expect(p.asnSnapshot.diklatTeknis).toEqual(['Pelayanan Prima']);

		const autoSyarat: SavePenilaian = {
			kompetensi: [],
			diklat: [],
			syarat: [
				{ item: 'pengalaman', skalaNilai: null, catatan: null },
				{ item: 'pangkat', skalaNilai: null, catatan: null },
				{ item: 'jenjangPendidikan', skalaNilai: null, catatan: null },
				{ item: 'bidangIlmu', skalaNilai: null, catatan: null },
				{ item: 'predikatSKP', skalaNilai: null, catatan: null }
			]
		};
		await penilaian.saveDraft(p.id, autoSyarat);
		const awal = (await repos.penilaian.listSyarat(p.id)).find((r) => r.item === 'predikatSKP');
		expect(awal?.skalaNilai).toBe('Diatas Standar');

		const live = await repos.asn.get('a-1');
		await repos.asn.upsert({ ...live, kategoriNilaiSKP: 'Butuh Perbaikan', golonganRuang: 'IVa' });

		await penilaian.saveDraft(p.id, autoSyarat);
		const akhir = (await repos.penilaian.listSyarat(p.id)).find((r) => r.item === 'predikatSKP');
		expect(akhir?.skalaNilai).toBe('Diatas Standar');

		const ctx = await penilaian.buildContext(p.id);
		expect(ctx.asnSnapshot.kategoriNilaiSKP).toBe('Sangat Baik');
		expect(ctx.asnSnapshot.golonganRuang).toBe('IId');
	});

	test('submit is blocked when required items are missing', async () => {
		const repos = makeRepos();
		const penilaian = penilaianService(repos);
		const { penugasanId: id } = await freshPenugasan(repos);
		let error: unknown;
		try {
			await penilaian.submit(id);
		} catch (e) {
			error = e;
		}
		expect((error as { code: string }).code).toBe('VALIDATION');
	});

	test('submit succeeds after a full save and advances sesi to menunggu_finalisasi', async () => {
		const repos = makeRepos();
		const penilaian = penilaianService(repos);
		const sesi = sesiService(repos);
		const { penugasanId: id, sesiId } = await freshPenugasan(repos);

		await penilaian.saveDraft(id, fullSave());
		await repos.penilaian.upsertPotensi(id, { KB: 80, KK: 80, MM: 80, PK: 80, POL: 80, TEG: 80, PD: 80, KD: 80, TAAT: 80, SE: 80, DTS: 80, MB: 80, ID: 80 });
		const updated = await penilaian.submit(id);
		expect(updated.status).toBe('disubmit');
		expect((await sesi.get(sesiId)).status).toBe('menunggu_finalisasi');
	});

	test('reopen locks input values and only allows label edits', async () => {
		const repos = makeRepos();
		const penilaian = penilaianService(repos);
		const penugasan = penugasanService(repos);
		const { penugasanId: id } = await freshPenugasan(repos);

		await penilaian.saveDraft(id, fullSave());
		await repos.penilaian.upsertPotensi(id, { KB: 80, KK: 80, MM: 80, PK: 80, POL: 80, TEG: 80, PD: 80, KD: 80, TAAT: 80, SE: 80, DTS: 80, MB: 80, ID: 80 });
		await penilaian.submit(id);
		const reopened = await penugasan.reopen(id);
		expect(reopened.status).toBe('belum');
		expect(reopened.inputLocked).toBe(true);

		const context = await penilaian.buildContext(id);
		expect(context.inputLocked).toBe(true);

		const changed = fullSave();
		const b3 = changed.kompetensi.find((k) => k.kompetensiId === 'k-bidang-3')!;
		b3.skor = 'BAIK';
		let lockError: unknown;
		try {
			await penilaian.saveDraft(id, changed);
		} catch (e) {
			lockError = e;
		}
		expect((lockError as { code: string }).code).toBe('VALIDATION');

		const labelOnly = fullSave();
		labelOnly.kompetensi.find((k) => k.kompetensiId === 'k-bidang-3')!.label = 'Diatas Standar';
		await penilaian.saveDraft(id, labelOnly);
		const rowsK = await repos.penilaian.listKompetensi(id);
		const b3After = rowsK.find((r) => r.kompetensiId === 'k-bidang-3');
		expect(b3After?.label).toBe('Diatas Standar');
		expect(b3After?.skor).toBe('CUKUP');
	});

	test('finalization requires menunggu_finalisasi and gates ASN results', async () => {
		const repos = makeRepos();
		const sesi = sesiService(repos);
		const penilaian = penilaianService(repos);
		const { penugasanId: id, sesiId } = await freshPenugasan(repos);

		let earlyError: unknown;
		try {
			await sesi.finalize(sesiId);
		} catch (e) {
			earlyError = e;
		}
		expect(earlyError).toBeDefined();

		await penilaian.saveDraft(id, fullSave());
		await repos.penilaian.upsertPotensi(id, { KB: 80, KK: 80, MM: 80, PK: 80, POL: 80, TEG: 80, PD: 80, KD: 80, TAAT: 80, SE: 80, DTS: 80, MB: 80, ID: 80 });
		await penilaian.submit(id);
		expect((await sesi.get(sesiId)).status).toBe('menunggu_finalisasi');

		expect(await penilaian.getHasilForAsn('a-1')).toHaveLength(0);

		const finalized = await sesi.finalize(sesiId);
		expect(finalized.status).toBe('selesai');
		expect(finalized.finalizedAt).not.toBeNull();

		const hasil = await penilaian.getHasilForAsn('a-1');
		expect(hasil).toHaveLength(1);
		expect(hasil[0].sesiId).toBe(sesiId);
		expect(hasil[0].skor.bidang).toBe(15);
		expect(hasil[0].skor.diklat).toBe(7);
		expect(hasil[0].skor.syarat).toBe(120);
	});
});
