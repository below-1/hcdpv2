import { describe, expect, test } from 'bun:test';
import { createApp } from './index';

const app = await createApp();
const admin = { 'X-Dev-Role': 'admin' };
const penilai = { 'X-Dev-Role': 'penilai' };

function tsv(rows: string[]): string {
	const header =
		'nip\tnama\tpangkat\tgolonganRuang\tjabatan\tjenisJabatan\tpendidikanTerakhir\tbidangKeilmuan\tunitOrganisasi\tdiklatTeknis\tdiklatManajerial\tdiklatFungsional\tpengalamanJabatan\tkategoriNilaiSKP\tpredikatKinerja';
	return [header, ...rows].join('\n');
}

function row(nip: string, jabatan: string): string {
	return `${nip}\tASN ${nip}\tPenata Muda\tIIIa\t${jabatan}\tPelaksana\tS1/D4\tManajemen\tBiro SDM\tPelayanan Prima\t\t\t5 tahun\tSangat Baik\tDiatas Ekspektasi`;
}

describe('master-data routes', () => {
	test('GET /api/kompetensi returns 24 kompetensi', async () => {
		const res = await app.request('/api/kompetensi', { headers: admin });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.items).toHaveLength(24);
	});

	test('GET /api/jabatan/auto lists the seeded auto-created jabatan', async () => {
		const res = await app.request('/api/jabatan/auto', { headers: admin });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.items.some((j: { nama: string }) => j.nama === 'Analis Kebijakan Baru')).toBe(true);
	});

	test('POST /api/kelompok-jabatan rejects invalid payload (400 VALIDATION)', async () => {
		const res = await app.request('/api/kelompok-jabatan', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: '{}'
		});
		expect(res.status).toBe(400);
		const body = await res.json();
		expect(body.error.code).toBe('VALIDATION');
	});

	test('POST /api/kelompok-jabatan creates and PUT kompetensi-default works', async () => {
		const created = await app.request('/api/kelompok-jabatan', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Kelas Baru' })
		});
		expect(created.status).toBe(201);
		const kelompok = await created.json();
		expect(kelompok.id).toBeDefined();

		const setDefault = await app.request(`/api/kelompok-jabatan/${kelompok.id}/kompetensi-default`, {
			method: 'PUT',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				kompetensi: [{ kompetensiId: 'k-manajerial-1', kategori: 'manajerial', nilaiStandard: 4 }]
			})
		});
		expect(setDefault.status).toBe(200);
		const body = await setDefault.json();
		expect(body.defaultKompetensi).toHaveLength(1);
	});

	test('POST /api/standar creates a draft version with kelompok defaults', async () => {
		const res = await app.request('/api/standar', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ jabatanId: 'j-2', copyFromActive: false })
		});
		expect(res.status).toBe(201);
		const body = await res.json();
		expect(body.versi).toBe(2);
		expect(body.aktif).toBe(false);
		expect(body.overrides.length).toBeGreaterThan(0);
	});

	test('POST /api/standar/:id/aktivasi deactivates the previous version', async () => {
		const created = await app.request('/api/standar', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ jabatanId: 'j-1', copyFromActive: true })
		});
		const draft = await created.json();
		const activated = await app.request(`/api/standar/${draft.id}/aktivasi`, { method: 'POST', headers: admin });
		expect(activated.status).toBe(200);
		const body = await activated.json();
		expect(body.aktif).toBe(true);

		const oldActive = await app.request('/api/standar/s-1', { headers: admin });
		const oldBody = await oldActive.json();
		expect(oldBody.aktif).toBe(false);
	});

	test('POST /api/asn/import uploads TSV and returns ImportBatch summary', async () => {
		const form = new FormData();
		form.append('file', new File([tsv([row('199001012011011001', 'Analis Layanan Umum')])], 'asn.tsv', { type: 'text/tab-separated-values' }));
		const res = await app.request('/api/asn/import', { method: 'POST', headers: admin, body: form });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.batch.jumlahAsnBaru).toBe(1);
		expect(body.batch.status).toBe('berhasil');
		expect(body.autoCreatedJabatan).toHaveLength(0);
	});

	test('mutations are rejected for non-admin roles (403 FORBIDDEN)', async () => {
		const res = await app.request('/api/jabatan', {
			method: 'POST',
			headers: { ...penilai, 'Content-Type': 'application/json' },
			body: JSON.stringify({ kode: '9', nama: 'Jabatan X' })
		});
		expect(res.status).toBe(403);
		const body = await res.json();
		expect(body.error.code).toBe('FORBIDDEN');
	});

	test('GET /api/pengguna/me reflects the dev role', async () => {
		const res = await app.request('/api/pengguna/me', { headers: { 'X-Dev-Role': 'penilai' } });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.role).toBe('penilai');
	});
});
