import { describe, expect, test } from 'bun:test';
import { createApp } from './index';

const app = await createApp();
const admin = { 'X-Dev-Role': 'admin' };
const penilai = { 'X-Dev-Role': 'penilai' };

describe('sesi & penilaian routes', () => {
	test('GET /api/penugasan/p-1/penilaian returns full assessment context', async () => {
		const res = await app.request('/api/penugasan/p-1/penilaian', { headers: penilai });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.penugasanId).toBe('p-1');
		expect(body.snapshot.bidangs).toHaveLength(8);
		expect(body.snapshot.diklats).toHaveLength(3);
		expect(body.snapshot.syarats).toHaveLength(5);
		expect(body.nilai.kompetensi).toHaveLength(24);
		expect(body.nilai.diklat).toHaveLength(3);
		expect(body.nilai.syarat).toHaveLength(5);
	});

	test('GET /api/penugasan/p-1/agregasi returns kategoriPotensi and box', async () => {
		const res = await app.request('/api/penugasan/p-1/agregasi', { headers: penilai });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.final).not.toBeNull();
		expect(body.kategoriPotensi).not.toBeNull();
		expect(body.box).toBeGreaterThanOrEqual(1);
		expect(body.box).toBeLessThanOrEqual(9);
	});

	test('POST /api/penugasan/:id/submit is blocked while incomplete (400)', async () => {
		const sesiRes = await app.request('/api/sesi', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Sesi Incomplete Test', periode: '2026' })
		});
		const sesi = await sesiRes.json();
		const penugasanRes = await app.request(`/api/sesi/${sesi.id}/penugasan`, {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ asnId: 'a-1', penilaiId: 'u-1' })
		});
		const penugasan = await penugasanRes.json();

		const res = await app.request(`/api/penugasan/${penugasan.id}/submit`, { method: 'POST', headers: penilai });
		expect(res.status).toBe(400);
		const body = await res.json();
		expect(body.error.code).toBe('VALIDATION');
	});

	test('POST /api/sesi/:id/penugasan blocks ASN without active standar (409 BLOCKED)', async () => {
		const sesiRes = await app.request('/api/sesi', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Sesi Blocked Test', periode: '2026' })
		});
		expect(sesiRes.status).toBe(201);
		const sesi = await sesiRes.json();

		const res = await app.request(`/api/sesi/${sesi.id}/penugasan`, {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ asnId: 'a-4', penilaiId: 'u-1' })
		});
		expect(res.status).toBe(409);
		const body = await res.json();
		expect(body.error.code).toBe('BLOCKED');
		expect(body.error.details.jabatanId).toBe('j-99');
	});

	test('POST /api/penugasan/p-2/buka-kembali reopens a submitted assignment with inputLocked', async () => {
		// Save draft + potensi and submit p-2 first
		const ctxRes = await app.request('/api/penugasan/p-2/penilaian', { headers: penilai });
		const ctx = await ctxRes.json();
		const komBody: Array<{ kompetensiId: string; kategori: string; skor: number | string; label: string }> = [];
		for (const b of ctx.snapshot.bidangs) {
			komBody.push({ kompetensiId: b.kompetensiId, kategori: 'bidang', skor: 'BAIK', label: 'Sesuai Standar' });
		}
		const masterKomRes = await app.request('/api/kompetensi', { headers: penilai });
		const masterKomBody = await masterKomRes.json();
		for (const k of masterKomBody.items) {
			if (k.kategori === 'manajerial' || k.kategori === '360') {
				komBody.push({ kompetensiId: k.id, kategori: k.kategori, skor: 4, label: 'Sesuai Standar' });
			}
		}
		await app.request('/api/penugasan/p-2/penilaian', {
			method: 'PUT',
			headers: { ...penilai, 'Content-Type': 'application/json' },
			body: JSON.stringify({ kompetensi: komBody, diklat: [], syarat: [] })
		});
		await app.request('/api/penugasan/p-2/potensi', {
			method: 'PUT',
			headers: { ...penilai, 'Content-Type': 'application/json' },
			body: JSON.stringify({ items: { KB: 80, KK: 80, MM: 80, PK: 80, POL: 80, TEG: 80, PD: 80, KD: 80, TAAT: 80, SE: 80, DTS: 80, MB: 80, ID: 80 } })
		});
		await app.request('/api/penugasan/p-2/submit', { method: 'POST', headers: penilai });

		const res = await app.request('/api/penugasan/p-2/buka-kembali', { method: 'POST', headers: admin });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.status).toBe('belum');
		expect(body.inputLocked).toBe(true);
	});

	test('GET /api/sesi/se-1 returns session detail with assignments and progres', async () => {
		const res = await app.request('/api/sesi/se-1', { headers: admin });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.penugasan).toHaveLength(350);
		expect(body.penugasan[0].progres).toHaveProperty('bidang');
		expect(body.penugasan[0].progres).toHaveProperty('360');
	});

	test('POST /api/sesi/:id/finalisasi is rejected while sesi is not menunggu_finalisasi (400)', async () => {
		const sesiRes = await app.request('/api/sesi', {
			method: 'POST',
			headers: { ...admin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Sesi Finalisasi Test', periode: '2026' })
		});
		expect(sesiRes.status).toBe(201);
		const sesi = await sesiRes.json();
		expect(sesi.status).toBe('draft');

		const res = await app.request(`/api/sesi/${sesi.id}/finalisasi`, { method: 'POST', headers: admin });
		expect(res.status).toBe(400);
		const body = await res.json();
		expect(body.error.code).toBe('VALIDATION');
	});

	test('GET /api/asn/a-2 shows no finalized results initially', async () => {
		const res = await app.request('/api/asn/a-2', { headers: admin });
		expect(res.status).toBe(200);
		const body = await res.json();
		expect(body.hasil).toHaveLength(0);
	});
});
