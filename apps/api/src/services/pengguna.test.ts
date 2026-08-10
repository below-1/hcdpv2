import { describe, expect, test } from 'bun:test';
import { penggunaListResponseSchema } from '@hcdp/contract';
import { createApp } from '../index';

const app = await createApp();

describe('GET /api/pengguna', () => {

	test('returns seeded penilai users for ?role=penilai', async () => {
		const res = await app.request('/api/pengguna?role=penilai', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(res.status).toBe(200);

		const json = await res.json();
		const parsed = penggunaListResponseSchema.parse(json);

		expect(parsed.meta.total).toBe(2);
		expect(parsed.items.map((u) => u.id)).toEqual(['u-1', 'u-2']);
		expect(parsed.items.every((u) => u.role === 'penilai')).toBe(true);
	});

	test('returns all seeded users when no role filter provided', async () => {
		const res = await app.request('/api/pengguna', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(res.status).toBe(200);

		const json = await res.json();
		const parsed = penggunaListResponseSchema.parse(json);

		expect(parsed.meta.total).toBe(4);
	});

	test('returns 400 VALIDATION for invalid role query parameter', async () => {
		const res = await app.request('/api/pengguna?role=invalid', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(res.status).toBe(400);

		const body = (await res.json()) as { error: { code: string } };
		expect(body.error.code).toBe('VALIDATION');
	});

	test('returns 403 FORBIDDEN for non-admin role', async () => {
		const res = await app.request('/api/pengguna?role=penilai', {
			headers: { 'X-Dev-Role': 'penilai' }
		});
		expect(res.status).toBe(403);
	});

	test('GET /api/pengguna/switcher returns all accounts including ASNs', async () => {
		const res = await app.request('/api/pengguna/switcher', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(res.status).toBe(200);

		const json = (await res.json()) as { items: Array<{ id: string; role: string }> };
		expect(json.items.length).toBe(705);
		expect(json.items.filter((i) => i.role === 'asn').length).toBe(702);
	});

	test('GET /api/penugasan/:id/penilaian returns 403 when penilai accesses another penilai assignment', async () => {
		// p-1 is assigned to u-1
		const res = await app.request('/api/penugasan/p-1/penilaian', {
			headers: { 'X-Dev-Role': 'penilai', 'X-Dev-User-Id': 'u-2' }
		});
		expect(res.status).toBe(403);
	});
});
