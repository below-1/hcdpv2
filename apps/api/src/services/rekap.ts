import type { Repositories } from '../boundary/ports';
import type { KategoriKompetensi } from '@hcdp/domain';
import { POTENSI_ITEM_KEYS, sumNilai } from '@hcdp/domain';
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
		const penugasanIds = penugasans.map((p) => p.id);
		const asnIds = [...new Set(penugasans.map((p) => p.asnId))];
		const [kompetensiMap, diklatMap, syaratMap, potensiMap, agregasiMap, asns] = await Promise.all([
			repos.penilaian.listKompetensiFor(penugasanIds),
			repos.penilaian.listDiklatFor(penugasanIds),
			repos.penilaian.listSyaratFor(penugasanIds),
			repos.penilaian.listPotensiFor(penugasanIds),
			agregasiSvc.getAgregasiForPenugasans(penugasanIds),
			repos.asn.getMany(asnIds)
		]);
		const jabatanIds = [...new Set(asns.map((a) => a.jabatanId).filter((id): id is string => id !== null))];
		const jabatans = jabatanIds.length > 0 ? await repos.jabatan.getMany(jabatanIds) : [];
		const asnById = new Map(asns.map((a) => [a.id, a]));
		const jabatanById = new Map(jabatans.map((j) => [j.id, j]));

		for (const p of penugasans) {
			const kompetensiRows = kompetensiMap.get(p.id) ?? [];
			const diklatRows = diklatMap.get(p.id) ?? [];
			const syaratRows = syaratMap.get(p.id) ?? [];
			const potensiRecord = potensiMap.get(p.id) ?? null;
			const agregasi = agregasiMap.get(p.id)!;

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

			const sum = (map: NilaiMap) => sumNilai(Object.values(map));

			const asn = asnById.get(p.asnId)!;
			const jabatanNama = asn.jabatanId ? (jabatanById.get(asn.jabatanId)?.nama ?? null) : null;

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
