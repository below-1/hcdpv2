import { describe, expect, test } from 'bun:test';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { createDb } from './client';
import * as s from './schema';
import type { AsnSnapshot, BobotDimensi } from '@hcdp/domain';
import { DEFAULT_BOBOT_DIMENSI } from '@hcdp/domain';

function makeDb() {
	const db = createDb(':memory:');
	return db;
}

describe('schema round-trips', () => {
	test('all 19 tables insert and read', async () => {
		const db = makeDb();
		await migrate(db, { migrationsFolder: './drizzle' });

		const now = new Date().toISOString();
		const bobot: BobotDimensi = { ...DEFAULT_BOBOT_DIMENSI };

		await db.insert(s.pengguna).values([
			{ id: 'p-admin', nama: 'Admin', role: 'admin' },
			{ id: 'p-penilai', nama: 'Penilai', role: 'penilai' }
		]);
		await db.insert(s.kelompokJabatan).values({ id: 'kj-1', nama: 'Ahli Muda' });
		await db.insert(s.kompetensi).values([
			{ id: 'k-bidang-1', kategori: 'bidang', kode: 1, nama: 'Penguasaan regulasi' },
			{ id: 'k-man-1', kategori: 'manajerial', kode: 1, nama: 'Integritas' },
			{ id: 'k-360-1', kategori: '360', kode: 1, nama: 'Integritas' }
		]);
		await db.insert(s.kelompokKompetensi).values({
			id: 'kk-1',
			kelompokJabatanId: 'kj-1',
			kompetensiId: 'k-man-1',
			kategori: 'manajerial',
			nilaiStandard: 3.5
		});
		await db.insert(s.jabatan).values({
			id: 'j-1',
			kode: '1',
			nama: 'Analis Layanan Umum',
			kelompokJabatanId: 'kj-1',
			autoCreated: false
		});
		await db.insert(s.standar).values({
			id: 'st-1',
			jabatanId: 'j-1',
			versi: 1,
			aktif: true,
			ikhtisar: 'Ikhtisar',
			urusanPemerintah: 'Urusan',
			createdAt: now
		});
		await db.insert(s.standarDiklat).values({
			id: 'sd-1',
			standarId: 'st-1',
			jenis: 'teknis',
			modeKonten: 'daftar',
			daftar: ['Diklat A', 'Diklat B'],
			deskripsi: null,
			kepentingan: 'Penting'
		});
		await db.insert(s.standarSyarat).values({
			id: 'ss-1',
			standarId: 'st-1',
			item: 'pangkat',
			nilai: 'Penata Muda',
			kepentingan: 'Mutlak'
		});
		await db.insert(s.standarKompetensi).values({
			id: 'sk-1',
			standarId: 'st-1',
			kompetensiId: 'k-bidang-1',
			levelWajib: 'BAIK'
		});
		await db.insert(s.standarKompetensiOverride).values({
			id: 'sko-1',
			standarId: 'st-1',
			kompetensiId: 'k-man-1',
			kategori: 'manajerial',
			nilaiStandard: 4
		});
		await db.insert(s.importBatch).values({
			id: 'ib-1',
			fileNama: 'asn.tsv',
			fileTanggal: now,
			jumlahBaris: 1,
			jumlahAsnBaru: 1,
			jumlahAsnDiupdate: 0,
			jumlahGagal: 0,
			status: 'berhasil'
		});
		await db.insert(s.asn).values({
			id: 'a-1',
			nip: '198001011990031001',
			nama: 'Test ASN',
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			jabatanId: 'j-1',
			jenisJabatan: 'Ahli Muda',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Informatika',
			unitOrganisasi: 'Biro Umum',
			diklatTeknis: ['Diklat A'],
			diklatManajerial: [],
			diklatFungsional: [],
			pengalamanJabatan: '2 tahun',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi',
			createdAt: now,
			updatedAt: now
		});
		await db.insert(s.asnJabatanHistory).values({
			id: 'ah-1',
			asnId: 'a-1',
			jabatanId: 'j-1',
			tglBerlaku: now,
			importBatchId: 'ib-1'
		});
		await db.insert(s.sesi).values({
			id: 'sesi-1',
			nama: 'Sesi 2026',
			periode: '2026',
			status: 'draft',
			createdAt: now,
			finalizedAt: null,
			bobotDimensi: bobot
		});

		const asnSnapshot: AsnSnapshot = {
			pangkat: 'Penata Muda',
			golonganRuang: 'IIIa',
			pendidikanTerakhir: 'S1/D4',
			bidangKeilmuan: 'Informatika',
			pengalamanJabatan: '2 tahun',
			kategoriNilaiSKP: 'Baik',
			predikatKinerja: 'Sesuai Ekspektasi',
			diklatTeknis: ['Diklat A'],
			diklatManajerial: [],
			diklatFungsional: []
		};
		await db.insert(s.penugasan).values({
			id: 'pg-1',
			sesiId: 'sesi-1',
			asnId: 'a-1',
			penilaiId: 'p-penilai',
			standarSnapshotId: 'st-1',
			asnSnapshot,
			status: 'belum',
			inputLocked: false
		});
		await db.insert(s.penilaianKompetensi).values({
			id: 'pk-1',
			penugasanId: 'pg-1',
			kompetensiId: 'k-bidang-1',
			kategori: 'bidang',
			skor: 'BAIK',
			label: 'Sesuai Standar',
			nilaiKonversi: 2.5,
			alasan: null,
			deskripsi: null
		});
		await db.insert(s.penilaianKompetensi).values({
			id: 'pk-2',
			penugasanId: 'pg-1',
			kompetensiId: 'k-man-1',
			kategori: 'manajerial',
			skor: 4,
			label: 'Diatas Standar',
			nilaiKonversi: 4,
			alasan: 'Bagus',
			deskripsi: null
		});
		await db.insert(s.penilaianDiklat).values({
			id: 'pd-1',
			penugasanId: 'pg-1',
			jenis: 'teknis',
			skalaNilai: 'Sesuai',
			nilaiKonversi: 4,
			catatan: null,
			deskripsi: null
		});
		await db.insert(s.penilaianSyarat).values({
			id: 'ps-1',
			penugasanId: 'pg-1',
			item: 'pangkat',
			skalaNilai: 'Lebih Tinggi',
			nilaiKonversi: 30,
			catatan: null,
			deskripsi: null
		});
		const potensiItems: Record<string, number> = {
			KB: 80,
			KK: 80,
			MM: 80,
			PK: 80,
			POL: 80,
			TEG: 80,
			PD: 80,
			KD: 80,
			TAAT: 80,
			SE: 80,
			DTS: 80,
			MB: 80,
			ID: 80
		};
		await db.insert(s.penilaianPotensi).values({
			id: 'pp-1',
			penugasanId: 'pg-1',
			items: potensiItems,
			skor: 80
		});

		const tables = [
			s.kelompokJabatan,
			s.kelompokKompetensi,
			s.jabatan,
			s.standar,
			s.standarDiklat,
			s.standarSyarat,
			s.kompetensi,
			s.standarKompetensi,
			s.standarKompetensiOverride,
			s.asn,
			s.asnJabatanHistory,
			s.importBatch,
			s.sesi,
			s.penugasan,
			s.penilaianKompetensi,
			s.penilaianDiklat,
			s.penilaianSyarat,
			s.penilaianPotensi,
			s.pengguna
		];
		for (const t of tables) {
			const rows = await db.select().from(t);
			expect(rows.length).toBeGreaterThan(0);
		}

		const asnRow = (await db.select().from(s.asn))[0];
		expect(asnRow.nip).toBe('198001011990031001');
		expect(asnRow.kategoriNilaiSKP).toBe('Baik');
		expect(asnRow.diklatTeknis).toEqual(['Diklat A']);

		const sesiRow = (await db.select().from(s.sesi))[0];
		expect(sesiRow.bobotDimensi).toEqual(bobot);

		const pgRow = (await db.select().from(s.penugasan))[0];
		expect(pgRow.asnSnapshot).toEqual(asnSnapshot);
		expect(pgRow.standarSnapshotId).toBe('st-1');

		const skorRow = (await db.select().from(s.penilaianKompetensi))[0];
		expect(skorRow.skor).toBe('BAIK');

		const potensiRow = (await db.select().from(s.penilaianPotensi))[0];
		expect(potensiRow.skor).toBe(80);
		expect(potensiRow.items.KB).toBe(80);
	});
});
