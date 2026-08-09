import { describe, expect, test } from 'bun:test';
import { createSeed } from './seed';

describe('seed integrity', () => {
	test('has 24 master kompetensi (8 per kategori)', () => {
		const seed = createSeed();
		expect(seed.kompetensi).toHaveLength(24);
		for (const kategori of ['bidang', 'manajerial', '360'] as const) {
			expect(seed.kompetensi.filter((k) => k.kategori === kategori)).toHaveLength(8);
		}
	});

	test('exactly one active standar per jabatan', () => {
		const seed = createSeed();
		for (const jab of seed.jabatan) {
			const standars = seed.standar.filter((s) => s.jabatanId === jab.id);
			const active = standars.filter((s) => s.aktif);
			expect(active.length).toBeLessThanOrEqual(1);
			if (standars.length > 0) expect(active.length).toBe(1);
		}
	});

	test('an ASN without an active standar exists (blocked-assignment edge)', () => {
		const seed = createSeed();
		const activeJabatanIds = new Set(seed.standar.filter((s) => s.aktif).map((s) => s.jabatanId));
		const noStandar = seed.asn.find((a) => a.jabatanId !== null && !activeJabatanIds.has(a.jabatanId));
		expect(noStandar).toBeDefined();
		expect(noStandar?.jabatanId).toBe(seed.jabatanTanpaStandar.id);
	});

	test('a snapshot standar represents all five dimensions', () => {
		const seed = createSeed();
		const full = seed.standar.find(
			(s) => s.overrides.some((o) => o.kategori === 'manajerial') && s.overrides.some((o) => o.kategori === '360')
		);
		expect(full).toBeDefined();
		expect(full?.bidangs).toHaveLength(8);
		expect(full?.diklats).toHaveLength(3);
		expect(full?.syarats).toHaveLength(5);
	});

	test('an empty diklat fungsional standard exists', () => {
		const seed = createSeed();
		const fungsional = seed.standar.find((s) => s.diklats.some((d) => d.jenis === 'fungsional' && d.daftar.length === 0));
		expect(fungsional).toBeDefined();
	});

	test('seed covers the something-wrong edge case', () => {
		const seed = createSeed();
		const edge = seed.asn.find((a) => a.kategoriNilaiSKP === null && a.golonganRuang === 'X');
		expect(edge).toBeDefined();
	});

	test('seeds potensi values for all penugasan with high variance', () => {
		const seed = createSeed();
		expect(seed.db.penilaianPotensi.size).toBe(seed.penugasan.length);
		const scores = [...seed.db.penilaianPotensi.values()].map((p) => p.skor);
		const minScore = Math.min(...scores);
		const maxScore = Math.max(...scores);
		expect(minScore).toBeLessThan(60);
		expect(maxScore).toBeGreaterThan(80);
	});
});
