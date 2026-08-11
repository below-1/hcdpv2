import { describe, expect, test } from 'bun:test';
import type { Standar, StandarDiklat } from '../types';
import { cloneStandar, createStandarTemplate, isDiklatEmpty, isSyaratEmpty } from './standar';

const baseStandar: Standar = {
	id: 's-1',
	jabatanId: 'j-1',
	versi: 1,
	aktif: true,
	ikhtisar: 'iktisar lama',
	urusanPemerintah: 'urusan',
	createdAt: '2026-01-01T00:00:00.000Z',
	bidangs: [{ id: 'b1', standarId: 's-1', kompetensiId: 'k1', levelWajib: 'CUKUP' }],
	diklats: [{ id: 'd1', standarId: 's-1', jenis: 'teknis', modeKonten: 'daftar', daftar: ['A'], deskripsi: null, kepentingan: 'Penting' }],
	syarats: [{ id: 'sy1', standarId: 's-1', item: 'pangkat', nilai: 'IIIb', kepentingan: 'Penting' }],
	overrides: [{ id: 'o1', standarId: 's-1', kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 3 }]
};

describe('core/standar', () => {
	test('isDiklatEmpty: daftar mode empty iff daftar list empty', () => {
		const empty: StandarDiklat = { id: 'x', standarId: 's', jenis: 'teknis', modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: 'Penting' };
		const filled: StandarDiklat = { ...empty, daftar: ['A'] };
		expect(isDiklatEmpty(empty)).toBe(true);
		expect(isDiklatEmpty(filled)).toBe(false);
	});

	test('isDiklatEmpty: deskripsi mode uses deskripsi, not daftar', () => {
		const viaDeskripsi: StandarDiklat = { id: 'x', standarId: 's', jenis: 'teknis', modeKonten: 'deskripsi', daftar: [], deskripsi: 'teks', kepentingan: 'Penting' };
		expect(isDiklatEmpty(viaDeskripsi)).toBe(false);
	});

	test('isSyaratEmpty: empty iff nilai blank', () => {
		expect(isSyaratEmpty({ id: 'x', standarId: 's', item: 'pangkat', nilai: '  ', kepentingan: 'Penting' })).toBe(true);
		expect(isSyaratEmpty({ id: 'x', standarId: 's', item: 'pangkat', nilai: 'IIIb', kepentingan: 'Penting' })).toBe(false);
	});

	test('cloneStandar: new id, versi bump, aktif false, children re-id + repoint', () => {
		const cloned = cloneStandar(baseStandar, 2, '2026-02-01T00:00:00.000Z');
		expect(cloned.id).not.toBe(baseStandar.id);
		expect(cloned.jabatanId).toBe(baseStandar.jabatanId);
		expect(cloned.versi).toBe(2);
		expect(cloned.aktif).toBe(false);
		expect(cloned.createdAt).toBe('2026-02-01T00:00:00.000Z');
		expect(cloned.bidangs[0].standarId).toBe(cloned.id);
		expect(cloned.bidangs[0].id).not.toBe(baseStandar.bidangs[0].id);
		expect(cloned.bidangs[0].kompetensiId).toBe(baseStandar.bidangs[0].kompetensiId);
		expect(cloned.diklats[0].standarId).toBe(cloned.id);
		expect(cloned.syarats[0].standarId).toBe(cloned.id);
		expect(cloned.overrides[0].standarId).toBe(cloned.id);
		expect(cloned.ikhtisar).toBe('iktisar lama');
	});

	test('createStandarTemplate: enum-driven diklat/syarat rows with defaults, levelWajib CUKUP', () => {
		const tpl = createStandarTemplate({
			id: 's-new',
			jabatanId: 'j-1',
			versi: 1,
			createdAt: '2026-03-01T00:00:00.000Z',
			bidangKompetensi: [{ id: 'k1', kategori: 'bidang', kode: 1, nama: 'Regulasi' }],
			defaultKompetensi: [{ id: 'kk1', kelompokJabatanId: 'kj1', kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 4 }]
		});
		expect(tpl.aktif).toBe(false);
		expect(tpl.ikhtisar).toBeNull();
		expect(tpl.urusanPemerintah).toBeNull();
		expect(tpl.bidangs).toHaveLength(1);
		expect(tpl.bidangs[0]).toMatchObject({ kompetensiId: 'k1', levelWajib: 'CUKUP', standarId: 's-new' });
		expect(tpl.diklats.map((d) => d.jenis)).toEqual(['teknis', 'manajerial', 'fungsional']);
		for (const d of tpl.diklats) {
			expect(d).toMatchObject({ modeKonten: 'daftar', daftar: [], deskripsi: null, kepentingan: 'Penting', standarId: 's-new' });
		}
		expect(tpl.syarats.map((s) => s.item)).toEqual(['pengalaman', 'pangkat', 'jenjangPendidikan', 'bidangIlmu', 'predikatSKP']);
		for (const s of tpl.syarats) {
			expect(s).toMatchObject({ nilai: '', kepentingan: 'Penting', standarId: 's-new' });
		}
		expect(tpl.overrides).toEqual([
			{ id: expect.any(String), standarId: 's-new', kompetensiId: 'm1', kategori: 'manajerial', nilaiStandard: 4 }
		]);
	});
});
