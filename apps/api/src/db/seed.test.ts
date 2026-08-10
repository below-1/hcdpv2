import { describe, expect, test } from 'bun:test';
import { count, eq } from 'drizzle-orm';
import { createTestDb } from './test-db';
import { seedDatabase } from './seed';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as s from './schema';

async function freshSeed() {
	const db = createTestDb();
	await migrate(db, { migrationsFolder: './drizzle' });
	return seedDatabase(db);
}

describe('seed integrity', () => {
	test('has 24 master kompetensi (8 per kategori)', async () => {
		const seed = await freshSeed();
		expect(seed.kompetensi).toHaveLength(24);
		for (const kategori of ['bidang', 'manajerial', '360'] as const) {
			expect(seed.kompetensi.filter((k) => k.kategori === kategori)).toHaveLength(8);
		}
	});

	test('exactly one active standar per jabatan', async () => {
		const seed = await freshSeed();
		const db = seed.db;
		const standars = await db.select().from(s.standar);
		const jabatanIds = new Set(standars.map((st) => st.jabatanId));
		for (const jabatanId of jabatanIds) {
			const perJabatan = standars.filter((st) => st.jabatanId === jabatanId);
			const active = perJabatan.filter((st) => st.aktif);
			expect(active.length).toBeLessThanOrEqual(1);
			if (perJabatan.length > 0) expect(active.length).toBe(1);
		}
	});

	test('an ASN without an active standar exists (blocked-assignment edge)', async () => {
		const seed = await freshSeed();
		const db = seed.db;
		const activeJabatanIds = new Set((await db.select().from(s.standar).where(eq(s.standar.aktif, true))).map((st) => st.jabatanId));
		const asnRows = await db.select().from(s.asn);
		const noStandar = asnRows.find((a) => a.jabatanId !== null && !activeJabatanIds.has(a.jabatanId));
		expect(noStandar).toBeDefined();
		expect(noStandar?.jabatanId).toBe(seed.jabatanTanpaStandar.id);
	});

	test('a snapshot standar represents all five dimensions', async () => {
		const seed = await freshSeed();
		const full = seed.standar.find(
			(s) => s.overrides.some((o) => o.kategori === 'manajerial') && s.overrides.some((o) => o.kategori === '360')
		);
		expect(full).toBeDefined();
		expect(full?.bidangs).toHaveLength(8);
		expect(full?.diklats).toHaveLength(3);
		expect(full?.syarats).toHaveLength(5);
	});

	test('an empty diklat fungsional standard exists', async () => {
		const seed = await freshSeed();
		const fungsional = seed.standar.find((s) => s.diklats.some((d) => d.jenis === 'fungsional' && d.daftar.length === 0));
		expect(fungsional).toBeDefined();
	});

	test('seed covers the something-wrong edge case', async () => {
		const seed = await freshSeed();
		const edge = seed.asn.find((a) => a.kategoriNilaiSKP === null && a.golonganRuang === 'X');
		expect(edge).toBeDefined();
	});

	test('seeds potensi values for all penugasan with high variance', async () => {
		const seed = await freshSeed();
		const db = seed.db;
		const potensiRows = await db.select().from(s.penilaianPotensi);
		const [penugasanCount] = await db.select({ n: count() }).from(s.penugasan);
		expect(potensiRows).toHaveLength(penugasanCount.n);
		const scores = potensiRows.map((p) => p.skor);
		const minScore = Math.min(...scores);
		const maxScore = Math.max(...scores);
		expect(minScore).toBeLessThan(60);
		expect(maxScore).toBeGreaterThan(80);
	});
});
