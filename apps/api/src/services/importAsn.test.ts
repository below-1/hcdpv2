import { describe, expect, test } from 'bun:test';
import { sql } from 'drizzle-orm';
import { freshSetup } from '../test-setup';
import type { Repositories } from '../boundary/ports';
import { importAsn } from './importAsn';

async function makeRepos(): Promise<Repositories> {
	return (await freshSetup()).repos;
}

function tsv(rows: string[]): string {
	const header =
		'nip\tnama\tpangkat\tgolonganRuang\tjabatan\tjenisJabatan\tpendidikanTerakhir\tbidangKeilmuan\tunitOrganisasi\tdiklatTeknis\tdiklatManajerial\tdiklatFungsional\tpengalamanJabatan\tkategoriNilaiSKP\tpredikatKinerja';
	return [header, ...rows].join('\n');
}

function row(nip: string, jabatan: string, extra = ''): string {
	return `${nip}\tASN ${nip}\tPenata Muda\tIIIa\t${jabatan}\tPelaksana\tS1/D4\tManajemen\tBiro SDM\tPelayanan Prima\t\t\t5 tahun\tSangat Baik\tDiatas Ekspektasi${extra}`;
}

describe('importAsn', () => {
	test('imports new ASN rows and produces a berhasil batch', async () => {
		const repos = await makeRepos();
		const result = await importAsn(repos, {
			fileNama: 'asn.tsv',
			fileTanggal: '2026-08-07T00:00:00.000Z',
			text: tsv([row('199001012011011001', 'Analis Layanan Umum'), row('199101112012012002', 'Analis Layanan Umum'), row('199202122013013003', 'Analis Pelanggaran Disiplin')])
		});

		expect(result.batch.jumlahBaris).toBe(3);
		expect(result.batch.jumlahAsnBaru).toBe(3);
		expect(result.batch.jumlahAsnDiupdate).toBe(0);
		expect(result.batch.jumlahGagal).toBe(0);
		expect(result.batch.status).toBe('berhasil');
		expect(result.errors).toHaveLength(0);
		expect(await repos.asn.getByNip('199001012011011001')).not.toBeNull();
	});

	test('marks duplicate NIP rows as gagal', async () => {
		const repos = await makeRepos();
		const text = tsv([row('199001012011011001', 'Analis Layanan Umum'), row('199001012011011001', 'Analis Layanan Umum')]);
		const result = await importAsn(repos, { fileNama: 'asn.tsv', fileTanggal: '2026-08-07T00:00:00.000Z', text });

		expect(result.batch.jumlahAsnBaru).toBe(1);
		expect(result.batch.jumlahGagal).toBe(1);
		expect(result.batch.status).toBe('sebagian');
		expect(result.errors).toHaveLength(1);
		expect(result.errors[0].nip).toBe('199001012011011001');
	});

	test('auto-creates unknown jabatan and flags it', async () => {
		const repos = await makeRepos();
		const result = await importAsn(repos, {
			fileNama: 'asn.tsv',
			fileTanggal: '2026-08-07T00:00:00.000Z',
			text: tsv([row('199001012011011001', 'Analis Kompensasi Baru')])
		});

		expect(result.autoCreatedJabatan).toHaveLength(1);
		expect(result.autoCreatedJabatan[0].autoCreated).toBe(true);
		expect((await repos.jabatan.list({ autoCreated: true })).length).toBeGreaterThan(0);
		const asn = await repos.asn.getByNip('199001012011011001');
		expect(asn?.jabatanId).toBe(result.autoCreatedJabatan[0].id);
	});

	test('re-import same NIP with a changed jabatan updates ASN and writes history', async () => {
		const repos = await makeRepos();
		await importAsn(repos, {
			fileNama: 'asn.tsv',
			fileTanggal: '2026-08-07T00:00:00.000Z',
			text: tsv([row('199001012011011001', 'Analis Layanan Umum')])
		});
		const result = await importAsn(repos, {
			fileNama: 'asn.tsv',
			fileTanggal: '2026-08-07T00:00:00.000Z',
			text: tsv([row('199001012011011001', 'Analis Pengembangan Karir')])
		});

		expect(result.batch.jumlahAsnDiupdate).toBe(1);
		expect(result.batch.jumlahAsnBaru).toBe(0);
		const asn = await repos.asn.getByNip('199001012011011001');
		expect(asn?.jabatanId).toBe('j-3');
		const history = await repos.asn.listJabatanHistory(asn!.id);
		expect(history).toHaveLength(1);
		expect(history[0].jabatanId).toBe('j-3');
		expect(history[0].importBatchId).toBe(result.batch.id);
	});

	test('unknown kategoriNilaiSKP imports as null instead of failing', async () => {
		const repos = await makeRepos();
		const bad = row('199001012011011001', 'Analis Layanan Umum', '\n').split('\t').map((v, i) => (i === 13 ? 'Luar Biasa' : v)).join('\t');
		const result = await importAsn(repos, { fileNama: 'asn.tsv', fileTanggal: '2026-08-07T00:00:00.000Z', text: tsv([bad]) });
		expect(result.batch.jumlahGagal).toBe(0);
		const asn = await repos.asn.getByNip('199001012011011001');
		expect(asn?.kategoriNilaiSKP).toBeNull();
	});

	test('normalizes predikatKinerja to canonical vocab at import', async () => {
		const repos = await makeRepos();
		const make = (nip: string, predikat: string) =>
			row(nip, 'Analis Layanan Umum', '\n').split('\t').map((v, i) => (i === 14 ? predikat : v)).join('\t');
		const text = tsv([
			make('199001012011011001', 'Di atas Ekspektasi'),
			make('199101112012012002', 'di bawah ekspektasi'),
			make('199202122013013003', 'Sesuai Ekspektasi'),
			make('199303132014014004', 'Gugur')
		]);
		const result = await importAsn(repos, { fileNama: 'asn.tsv', fileTanggal: '2026-08-07T00:00:00.000Z', text });

		expect(result.batch.jumlahGagal).toBe(0);
		expect((await repos.asn.getByNip('199001012011011001'))?.predikatKinerja).toBe('Diatas Ekspektasi');
		expect((await repos.asn.getByNip('199101112012012002'))?.predikatKinerja).toBe('Perlu Perbaikan');
		expect((await repos.asn.getByNip('199202122013013003'))?.predikatKinerja).toBe('Sesuai Ekspektasi');
		expect((await repos.asn.getByNip('199303132014014004'))?.predikatKinerja).toBeNull();
	});

	test('import failure rolls back atomically', async () => {
		const setup = await freshSetup();
		await setup.db.run(sql`DROP TABLE import_batch`);
		const text = tsv([row('199001012011011001', 'Analis Kompensasi Baru')]);

		await expect(importAsn(setup.repos, { fileNama: 'asn.tsv', fileTanggal: '2026-08-07T00:00:00.000Z', text })).rejects.toThrow();

		expect(await setup.repos.asn.getByNip('199001012011011001')).toBeNull();
		const created = await setup.repos.jabatan.list({ autoCreated: true });
		expect(created.some((j) => j.nama === 'Analis Kompensasi Baru')).toBe(false);
	});
});
