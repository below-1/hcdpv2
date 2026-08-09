import type { Repositories } from '../boundary/ports';
import type { KategoriKompetensi } from '@hcdp/domain';
import { POTENSI_ITEM_KEYS } from '@hcdp/domain';
import type { RekapRow, SesiRekapResponse } from '@hcdp/contract';
import { agregasiService } from './agregasi';

const KATEGORI_KEY: Record<KategoriKompetensi, 'bidang' | 'manajerial' | '360'> = {
	bidang: 'bidang',
	manajerial: 'manajerial',
	'360': '360'
};

type NilaiMap = Record<string, number | null>;

export function rekapService(repos: Repositories) {
	async function getSesiRekap(sesiId: string): Promise<SesiRekapResponse> {
		const sesi = await repos.sesi.get(sesiId);
		const penugasans = await repos.penugasan.list(sesiId);
		const kompetensi = await repos.kompetensi.list();
		const agregasiSvc = agregasiService(repos);

		const byKategori = (kategori: KategoriKompetensi) =>
			kompetensi.filter((k) => k.kategori === kategori).map((k) => k.id);

		const rows: RekapRow[] = [];
		for (const p of penugasans) {
			const [kompetensiRows, diklatRows, syaratRows, potensiRecord, agregasi] = await Promise.all([
				repos.penilaian.listKompetensi(p.id),
				repos.penilaian.listDiklat(p.id),
				repos.penilaian.listSyarat(p.id),
				repos.penilaian.getPotensi(p.id),
				agregasiSvc.getAgregasiForPenugasan(p.id)
			]);

			const nilai: RekapRow['nilai'] = { bidang: {}, manajerial: {}, '360': {}, diklat: {}, syarat: {}, potensi: {} };
			for (const r of kompetensiRows) {
				const key = KATEGORI_KEY[r.kategori];
				nilai[key][r.kompetensiId] = r.nilaiKonversi;
			}
			for (const d of diklatRows) {
				nilai.diklat[d.jenis] = d.nilaiKonversi;
			}
			for (const s of syaratRows) {
				nilai.syarat[s.item] = s.nilaiKonversi;
			}
			for (const key of POTENSI_ITEM_KEYS) {
				nilai.potensi[key] = potensiRecord?.items?.[key] ?? null;
			}

			const sum = (map: NilaiMap) => Object.values(map).reduce<number>((acc, v) => acc + (v ?? 0), 0);

			const asn = await repos.asn.get(p.asnId);
			let jabatanNama: string | null = null;
			if (asn.jabatanId) {
				try {
					jabatanNama = (await repos.jabatan.get(asn.jabatanId)).nama;
				} catch {
					jabatanNama = null;
				}
			}

			rows.push({
				penugasanId: p.id,
				status: p.status,
				asn: {
					id: asn.id,
					nip: asn.nip,
					nama: asn.nama,
					jabatanId: asn.jabatanId,
					jabatanNama
				},
				nilai,
				totals: {
					bidang: sum(nilai.bidang),
					manajerial: sum(nilai.manajerial),
					'360': sum(nilai['360']),
					diklat: sum(nilai.diklat),
					syarat: sum(nilai.syarat),
					potensi: potensiRecord?.skor ?? 0
				},
				skorAkhir: agregasi.final,
				kategoriPotensi: agregasi.kategoriPotensi,
				box: agregasi.box
			});
		}

		return {
			sesiId: sesi.id,
			sesiNama: sesi.nama,
			columns: {
				bidang: byKategori('bidang'),
				manajerial: byKategori('manajerial'),
				'360': byKategori('360')
			},
			rows
		};
	}

	return { getSesiRekap };
}
