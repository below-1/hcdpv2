import { describe, expect, test } from 'bun:test';
import { dashboardResponseSchema } from '@hcdp/contract';
import { createTestDb } from '../db/test-db';
import { seedDatabase } from '../db/seed';
import { createDrizzleRepositories } from '../infra/drizzle/repos';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { dashboardService } from './dashboard';
import { createApp } from '../index';
import type { Repositories } from '../boundary/ports';

async function freshRepos(): Promise<{ repos: Repositories }> {
	const db = createTestDb();
	await migrate(db, { migrationsFolder: './drizzle' });
	await seedDatabase(db);
	return { repos: createDrizzleRepositories(db) };
}

describe('dashboardService', () => {
	test('getStats returns seed-truthful counts', async () => {
		const { repos } = await freshRepos();
		const service = dashboardService(repos);

		const stats = await service.getStats();

		expect(stats.jumlahAsn).toBe(701);
		expect(stats.sesiAktif).toBe(2);
		expect(stats.penugasanDisubmit).toBe(0);
		expect(stats.menungguFinalisasi).toBe(0);
		expect(stats.sesiTerbaru.length).toBe(2);

		// sesiTerbaru ordered by createdAt desc: se-2 (2026-08-03), se-1 (2026-08-02)
		expect(stats.sesiTerbaru[0].id).toBe('se-2');
		expect(stats.sesiTerbaru[0].progres).toEqual({ total: 350, disubmit: 0 });

		expect(stats.sesiTerbaru[1].id).toBe('se-1');
		expect(stats.sesiTerbaru[1].progres).toEqual({ total: 350, disubmit: 0 });

		expect(stats.distribusiBox).toHaveLength(9);
		expect(stats.distribusiBox.reduce((acc, d) => acc + d.jumlah, 0)).toBe(0);
	});

	test('distribusiBox counts submitted penugasan by box', async () => {
		const { repos } = await freshRepos();

		const p1 = await repos.penugasan.get('p-1');
		await repos.penugasan.update('p-1', { ...p1, status: 'disubmit' });

		const stats = await dashboardService(repos).getStats();

		expect(stats.penugasanDisubmit).toBe(1);
		const total = stats.distribusiBox.reduce((acc, d) => acc + d.jumlah, 0);
		expect(total).toBe(1);
		const boxed = stats.distribusiBox.find((d) => d.jumlah > 0)!;
		expect(boxed.box).toBeGreaterThanOrEqual(1);
		expect(boxed.box).toBeLessThanOrEqual(9);
	});
});

const app = await createApp();

describe('GET /api/dashboard', () => {

	test('returns HTTP 200 with schema-validated payload for admin role', async () => {
		const res = await app.request('/api/dashboard', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(res.status).toBe(200);

		const json = await res.json();
		const parsed = dashboardResponseSchema.safeParse(json);
		expect(parsed.success).toBe(true);

		if (parsed.success) {
			expect(parsed.data.jumlahAsn).toBe(701);
			expect(parsed.data.sesiAktif).toBe(2);
			expect(parsed.data.penugasanDisubmit).toBe(0);
			expect(parsed.data.menungguFinalisasi).toBe(0);
		}
	});

	test('returns HTTP 200 for penilai role', async () => {
		const res = await app.request('/api/dashboard', {
			headers: { 'X-Dev-Role': 'penilai' }
		});
		expect(res.status).toBe(200);
	});

	test('returns HTTP 403 for asn role', async () => {
		const res = await app.request('/api/dashboard', {
			headers: { 'X-Dev-Role': 'asn' }
		});
		expect(res.status).toBe(403);
	});
});
