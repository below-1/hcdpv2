import type { KelompokKompetensi, Kompetensi, Standar, StandarDiklat, StandarKompetensi, StandarKompetensiOverride, StandarSyarat } from '../types';
import { ITEM_SYARAT, JENIS_DIKLAT } from '../enums';

export function isDiklatEmpty(d: StandarDiklat): boolean {
	return d.modeKonten === 'daftar' ? d.daftar.length === 0 : !(d.deskripsi ?? '').trim();
}

export function isSyaratEmpty(s: StandarSyarat): boolean {
	return s.nilai.trim() === '';
}

export function cloneStandar(active: Standar, versi: number, createdAt: string): Standar {
	const id = crypto.randomUUID();
	const cloneId = <T extends { id: string; standarId: string }>(item: T): T => ({ ...item, id: crypto.randomUUID(), standarId: id });
	return {
		...active,
		id,
		versi,
		aktif: false,
		createdAt,
		bidangs: active.bidangs.map(cloneId),
		diklats: active.diklats.map(cloneId),
		syarats: active.syarats.map(cloneId),
		overrides: active.overrides.map(cloneId)
	};
}

export function createStandarTemplate(input: {
	id: string;
	jabatanId: string;
	versi: number;
	createdAt: string;
	bidangKompetensi: Kompetensi[];
	defaultKompetensi: KelompokKompetensi[];
}): Standar {
	const { id, jabatanId, versi, createdAt, bidangKompetensi, defaultKompetensi } = input;
	return {
		id,
		jabatanId,
		versi,
		aktif: false,
		ikhtisar: null,
		urusanPemerintah: null,
		createdAt,
		bidangs: bidangKompetensi.map<StandarKompetensi>((b) => ({
			id: crypto.randomUUID(),
			standarId: id,
			kompetensiId: b.id,
			levelWajib: 'CUKUP'
		})),
		diklats: JENIS_DIKLAT.map<StandarDiklat>((jenis) => ({
			id: crypto.randomUUID(),
			standarId: id,
			jenis,
			modeKonten: 'daftar',
			daftar: [],
			deskripsi: null,
			kepentingan: 'Penting'
		})),
		syarats: ITEM_SYARAT.map<StandarSyarat>((item) => ({
			id: crypto.randomUUID(),
			standarId: id,
			item,
			nilai: '',
			kepentingan: 'Penting'
		})),
		overrides: defaultKompetensi.map<StandarKompetensiOverride>((kk) => ({
			id: crypto.randomUUID(),
			standarId: id,
			kompetensiId: kk.kompetensiId,
			kategori: kk.kategori,
			nilaiStandard: kk.nilaiStandard
		}))
	};
}
