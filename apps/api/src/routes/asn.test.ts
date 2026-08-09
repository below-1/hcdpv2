import { describe, expect, test } from 'bun:test';
import { createApp } from '../index';

describe('asnRoutes', () => {
	test('PATCH /api/asn/:id updates ASN profile and records jabatan history on change', async () => {
		const app = createApp();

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
});
