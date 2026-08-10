import { describe, expect, test } from 'bun:test';
import { createApp } from '../index';

describe('asnRoutes', () => {
	test('PATCH /api/asn/:id updates ASN profile and records jabatan history on change', async () => {
		const app = await createApp();

		// Fetch initial ASN a-1
		const getRes = await app.request('/api/asn/a-1', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(getRes.status).toBe(200);
		const initial = await getRes.json();
		expect(initial.asn.nama).toBe('Budi Santoso');

		// PATCH update nama and jabatanId
		const patchRes = await app.request('/api/asn/a-1', {
			method: 'PATCH',
			headers: {
				'Content-Type': 'application/json',
				'X-Dev-Role': 'admin'
			},
			body: JSON.stringify({
				nama: 'Budi Santoso Edited',
				pangkat: 'Pembina Utama',
				jabatanId: 'j-2'
			})
		});
		expect(patchRes.status).toBe(200);
		const updated = await patchRes.json();
		expect(updated.nama).toBe('Budi Santoso Edited');
		expect(updated.pangkat).toBe('Pembina Utama');

		// Verify detail returns updated history
		const detailRes = await app.request('/api/asn/a-1', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		const detail = await detailRes.json();
		expect(detail.asn.nama).toBe('Budi Santoso Edited');
		expect(detail.riwayat.some((r: { jabatanId: string }) => r.jabatanId === 'j-2')).toBe(true);
	});

	test('PATCH /api/asn/:id updates diklat arrays and leaves existing session penugasan snapshot frozen', async () => {
		const app = await createApp();

		// 1. Update live ASN diklat
		const patchRes = await app.request('/api/asn/a-1', {
			method: 'PATCH',
			headers: {
				'Content-Type': 'application/json',
				'X-Dev-Role': 'admin'
			},
			body: JSON.stringify({
				diklatTeknis: ['Diklat A', 'Diklat B'],
				diklatManajerial: ['Diklat M1'],
				diklatFungsional: ['Diklat F1']
			})
		});
		expect(patchRes.status).toBe(200);
		const updatedAsn = await patchRes.json();
		expect(updatedAsn.diklatTeknis).toEqual(['Diklat A', 'Diklat B']);
		expect(updatedAsn.diklatManajerial).toEqual(['Diklat M1']);

		// 2. Create penugasan in session se-2
		const assignRes = await app.request('/api/sesi/se-2/penugasan', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Dev-Role': 'admin'
			},
			body: JSON.stringify({
				asnId: 'a-1',
				penilaiId: 'u-1'
			})
		});
		expect(assignRes.status).toBe(201);
		const created = await assignRes.json();
		const penugasanId = created.id;

		// 3. Update live ASN diklat again
		await app.request('/api/asn/a-1', {
			method: 'PATCH',
			headers: {
				'Content-Type': 'application/json',
				'X-Dev-Role': 'admin'
			},
			body: JSON.stringify({
				diklatTeknis: ['Diklat C New'],
				diklatManajerial: ['Diklat M2 New']
			})
		});

		// 4. Verify penugasan item snapshot remains frozen with old diklat
		const penugasanRes = await app.request(`/api/penugasan/${penugasanId}/penilaian`, {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(penugasanRes.status).toBe(200);
		const penugasanData = await penugasanRes.json();
		expect(penugasanData.asnSnapshot.diklatTeknis).toEqual(['Diklat A', 'Diklat B']);
		expect(penugasanData.asnSnapshot.diklatManajerial).toEqual(['Diklat M1']);

		// 5. Verify live ASN detail has the new diklat
		const liveDetailRes = await app.request('/api/asn/a-1', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		const liveDetail = await liveDetailRes.json();
		expect(liveDetail.asn.diklatTeknis).toEqual(['Diklat C New']);
	});
});
