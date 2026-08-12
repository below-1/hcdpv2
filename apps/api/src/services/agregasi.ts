import type {
	HasilAgregasi,
	PenilaianDiklat,
	PenilaianKompetensi,
	PenilaianPotensi,
	PenilaianSyarat,
	Penugasan,
	Sesi,
	Standar
} from '@hcdp/domain';
import { aggregatePenilaian, boxKategori, DEFAULT_BOBOT_DIMENSI, DIMENSI_MAX_POIN, SYARAT_ITEM_MAX_POIN } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';

interface AgregasiInput {
	penugasan: Penugasan;
	sesi: Sesi;
	standar: Standar;
	kompetensiList: PenilaianKompetensi[];
	diklatList: PenilaianDiklat[];
	syaratList: PenilaianSyarat[];
	potensi: PenilaianPotensi | null;
}

function aggregateFor(input: AgregasiInput): HasilAgregasi {
	const { penugasan, sesi, standar, kompetensiList, diklatList, syaratList, potensi } = input;
	const bobot = sesi.bobotDimensi ?? DEFAULT_BOBOT_DIMENSI;

	const bidangNilai = standar.bidangs.map((b) => {
		const item = kompetensiList.find((k) => k.kompetensiId === b.kompetensiId && k.kategori === 'bidang');
		return { nilaiKonversi: item?.nilaiKonversi ?? null, maxPossibleNilai: DIMENSI_MAX_POIN.bidang };
	});

	const manajerialKompetensi = standar.overrides.filter((o) => o.kategori === 'manajerial');
	const manajerialNilai = manajerialKompetensi.map((m) => {
		const item = kompetensiList.find((k) => k.kompetensiId === m.kompetensiId && k.kategori === 'manajerial');
		return { nilaiKonversi: item?.nilaiKonversi ?? null, maxPossibleNilai: DIMENSI_MAX_POIN.manajerial };
	});

	const v360Kompetensi = standar.overrides.filter((o) => o.kategori === '360');
	const v360Nilai = v360Kompetensi.map((s) => {
		const item = kompetensiList.find((k) => k.kompetensiId === s.kompetensiId && k.kategori === '360');
		return { nilaiKonversi: item?.nilaiKonversi ?? null, maxPossibleNilai: DIMENSI_MAX_POIN['360'] };
	});

	const diklatNilai = standar.diklats.map((d) => {
		const item = diklatList.find((dk) => dk.jenis === d.jenis);
		const isEmpty = !d.daftar || d.daftar.length === 0;
		return {
			nilaiKonversi: isEmpty ? null : (item?.nilaiKonversi ?? null),
			maxPossibleNilai: DIMENSI_MAX_POIN.diklat,
			isEmptyDiklat: isEmpty
		};
	});

	const syaratNilai = standar.syarats.map((s) => {
		const item = syaratList.find((sy) => sy.item === s.item);
		return {
			nilaiKonversi: item?.nilaiKonversi ?? null,
			maxPossibleNilai: SYARAT_ITEM_MAX_POIN[s.item]
		};
	});

	const potensiInput = {
		skor: potensi?.skor ?? null
	};

	const hasil = aggregatePenilaian({
		bobot,
		bidang: bidangNilai,
		manajerial: manajerialNilai,
		'360': v360Nilai,
		diklat: diklatNilai,
		syarat: syaratNilai,
		potensi: potensiInput
	});

	hasil.box = boxKategori(hasil.kategoriPotensi, penugasan.asnSnapshot.predikatKinerja);

	return hasil;
}

export function agregasiService(repos: Repositories) {
	return {
		async getAgregasiForPenugasan(penugasanId: string): Promise<HasilAgregasi> {
			const penugasan = await repos.penugasan.get(penugasanId);
			const [sesi, standar, kompetensiList, diklatList, syaratList, potensi] = await Promise.all([
				repos.sesi.get(penugasan.sesiId),
				repos.standar.get(penugasan.standarSnapshotId),
				repos.penilaian.listKompetensi(penugasanId),
				repos.penilaian.listDiklat(penugasanId),
				repos.penilaian.listSyarat(penugasanId),
				repos.penilaian.getPotensi(penugasanId)
			]);
			return aggregateFor({ penugasan, sesi, standar, kompetensiList, diklatList, syaratList, potensi });
		},

		async getAgregasiForPenugasans(ids: string[]): Promise<Map<string, HasilAgregasi>> {
			const uniq = [...new Set(ids)];
			if (uniq.length === 0) return new Map();
			const penugasans = await repos.penugasan.getMany(uniq);
			if (penugasans.length === 0) return new Map();
			const sesiIds = [...new Set(penugasans.map((p) => p.sesiId))];
			const standarIds = [...new Set(penugasans.map((p) => p.standarSnapshotId))];
			const [sesiMap, standarMap, kompetensiMap, diklatMap, syaratMap, potensiMap] = await Promise.all([
				repos.sesi.getMany(sesiIds),
				repos.standar.getMany(standarIds),
				repos.penilaian.listKompetensiFor(uniq),
				repos.penilaian.listDiklatFor(uniq),
				repos.penilaian.listSyaratFor(uniq),
				repos.penilaian.listPotensiFor(uniq)
			]);
			const sesiById = new Map(sesiMap.map((s) => [s.id, s]));
			const standarById = new Map(standarMap.map((s) => [s.id, s]));
			const hasil = new Map<string, HasilAgregasi>();
			for (const p of penugasans) {
				hasil.set(
					p.id,
					aggregateFor({
						penugasan: p,
						sesi: sesiById.get(p.sesiId)!,
						standar: standarById.get(p.standarSnapshotId)!,
						kompetensiList: kompetensiMap.get(p.id) ?? [],
						diklatList: diklatMap.get(p.id) ?? [],
						syaratList: syaratMap.get(p.id) ?? [],
						potensi: potensiMap.get(p.id) ?? null
					})
				);
			}
			return hasil;
		}
	};
}
