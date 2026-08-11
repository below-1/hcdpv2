import type { HasilAgregasi } from '@hcdp/domain';
import { aggregatePenilaian, boxKategori, DEFAULT_BOBOT_DIMENSI, DIMENSI_MAX_POIN, SYARAT_ITEM_MAX_POIN } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';

export function agregasiService(repos: Repositories) {
	return {
		async getAgregasiForPenugasan(penugasanId: string): Promise<HasilAgregasi> {
			const penugasan = await repos.penugasan.get(penugasanId);
			const sesi = await repos.sesi.get(penugasan.sesiId);
			const standar = await repos.standar.get(penugasan.standarSnapshotId);

			const bobot = sesi.bobotDimensi ?? DEFAULT_BOBOT_DIMENSI;

			const kompetensiList = await repos.penilaian.listKompetensi(penugasanId);
			const diklatList = await repos.penilaian.listDiklat(penugasanId);
			const syaratList = await repos.penilaian.listSyarat(penugasanId);
			const potensi = await repos.penilaian.getPotensi(penugasanId);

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
	};
}
