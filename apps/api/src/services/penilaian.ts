import {
	bidangDeskripsi,
	bidangNilai,
	bidangSubResult,
	compareAsnPangkat,
	compareBidang,
	compareJenjang,
	compareManajerial,
	comparePredikatSKP,
	diklatDeskripsi,
	diklatNilai,
	diklatSubResult,
	isDiklatEmpty,
	isSyaratEmpty,
	manajerialNilai,
	manajerialSubResult,
	missingRequiredItems,
	sub360SubResult,
	syaratDeskripsi,
	syaratNilai,
	syaratSubResult,
	sumNilaiKonversi
} from '@hcdp/domain';
import type { KategoriKompetensi, LabelBidang, LabelKompetensi, LabelManajerial, LevelBidang, SkalaSyarat, Standar } from '@hcdp/domain';
import type { AssessmentContext, HasilSesi, SaveDiklat, SaveKompetensi, SavePenilaian, SaveSyarat } from '@hcdp/contract';
import type { AsnSnapshot, PenilaianDiklat, PenilaianKompetensi, PenilaianSyarat, Penugasan } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';
import { validation } from '../boundary/errors';
import { agregasiService } from './agregasi';
import { sesiService } from './sesi';

function nilaiStandard(snapshot: Standar, kompetensiId: string, kategori: KategoriKompetensi): number {
	return snapshot.overrides.find((o) => o.kompetensiId === kompetensiId && o.kategori === kategori)?.nilaiStandard ?? 4;
}

function recomputeKompetensi(snapshot: Standar, item: SaveKompetensi): Omit<PenilaianKompetensi, 'id'> {
	const { kompetensiId, kategori, skor, label, alasan } = item;
	let labelFinal: LabelKompetensi | null;
	if (skor === null) {
		labelFinal = label ?? null;
	} else if (kategori === 'bidang') {
		const levelWajib = snapshot.bidangs.find((b) => b.kompetensiId === kompetensiId)?.levelWajib;
		const auto = levelWajib ? compareBidang(skor as LevelBidang, levelWajib) : null;
		labelFinal = label ?? auto;
	} else {
		const auto = compareManajerial(skor as number, nilaiStandard(snapshot, kompetensiId, kategori));
		labelFinal = label ?? auto;
	}
	const nilaiKonversi = labelFinal
		? kategori === 'bidang'
			? bidangNilai(labelFinal as LabelBidang | 'something wrong')
			: manajerialNilai(labelFinal as LabelManajerial | 'something wrong')
		: null;
	const deskripsi = kategori === 'bidang' ? bidangDeskripsi(kompetensiId, labelFinal as LabelBidang | 'something wrong' | null) : null;
	return { penugasanId: '', kompetensiId, kategori, skor: skor ?? null, label: labelFinal, nilaiKonversi, alasan: alasan ?? null, deskripsi };
}

function recomputeDiklat(snapshot: Standar, item: SaveDiklat): Omit<PenilaianDiklat, 'id'> {
	const std = snapshot.diklats.find((d) => d.jenis === item.jenis);
	const empty = std ? isDiklatEmpty(std) : false;
	const skala = empty ? 'empty' : item.skalaNilai;
	const nilaiKonversi = skala ? diklatNilai(skala) : null;
	const deskripsi = diklatDeskripsi(item.jenis, skala);
	return { penugasanId: '', jenis: item.jenis, skalaNilai: skala, nilaiKonversi, catatan: item.catatan ?? null, deskripsi };
}

function recomputeSyarat(snapshot: Standar, asnSnapshot: AsnSnapshot, item: SaveSyarat): Omit<PenilaianSyarat, 'id'> {
	const std = snapshot.syarats.find((s) => s.item === item.item);
	const empty = std ? isSyaratEmpty(std) : true;
	if (empty) {
		return { penugasanId: '', item: item.item, skalaNilai: null, nilaiKonversi: syaratNilai(item.item, null), catatan: item.catatan ?? null, deskripsi: syaratDeskripsi(item.item, null) };
	}

	let skala: SkalaSyarat | null;
	if (item.item === 'pangkat') {
		skala = item.skalaNilai ?? compareAsnPangkat(asnSnapshot, std?.nilai ?? null);
	} else if (item.item === 'jenjangPendidikan') {
		skala = item.skalaNilai ?? compareJenjang(asnSnapshot.pendidikanTerakhir, std?.nilai ?? null);
	} else if (item.item === 'predikatSKP') {
		skala = comparePredikatSKP(asnSnapshot.kategoriNilaiSKP, std?.nilai ?? null);
	} else {
		skala = item.skalaNilai ?? null;
	}

	const nilaiKonversi = skala ? syaratNilai(item.item, skala) : null;
	const deskripsi = syaratDeskripsi(item.item, skala);
	return { penugasanId: '', item: item.item, skalaNilai: skala, nilaiKonversi, catatan: item.catatan ?? null, deskripsi };
}

export function penilaianService(repos: Repositories) {
	async function buildContext(penugasanId: string): Promise<AssessmentContext> {
		const penugasan = await repos.penugasan.get(penugasanId);
		const asn = await repos.asn.get(penugasan.asnId);
		const snapshot = await repos.standar.get(penugasan.standarSnapshotId);
		const [kompetensi, diklat, syarat] = await Promise.all([
			repos.penilaian.listKompetensi(penugasanId),
			repos.penilaian.listDiklat(penugasanId),
			repos.penilaian.listSyarat(penugasanId)
		]);
		const kompetensiWithDeskripsi = kompetensi.map((k) => ({
			...k,
			deskripsi: k.deskripsi ?? (k.kategori === 'bidang' ? bidangDeskripsi(k.kompetensiId, k.label as LabelBidang | 'something wrong' | null) : null)
		}));
		const diklatWithDeskripsi = diklat.map((d) => ({
			...d,
			deskripsi: d.deskripsi ?? diklatDeskripsi(d.jenis, d.skalaNilai)
		}));
		const syaratWithDeskripsi = syarat.map((s) => ({
			...s,
			deskripsi: s.deskripsi ?? syaratDeskripsi(s.item, s.skalaNilai)
		}));

		const bidangLevels = snapshot.bidangs.map((b) => {
			const row = kompetensi.find((k) => k.kategori === 'bidang' && k.kompetensiId === b.kompetensiId);
			return (row?.skor as LevelBidang | null) ?? null;
		});
		const bidangHasil = bidangSubResult(bidangLevels);

		const manajerialScores = kompetensi.filter((k) => k.kategori === 'manajerial').map((k) => k.nilaiKonversi);
		const manajerialHasil = manajerialSubResult(manajerialScores);

		const tigaEnamNolScores = kompetensi.filter((k) => k.kategori === '360').map((k) => k.nilaiKonversi);
		const tigaEnamNolHasil = sub360SubResult(tigaEnamNolScores);

		const diklatScores = diklat.map((d) => d.nilaiKonversi);
		const diklatHasil = diklatSubResult(diklatScores);

		const syaratScores = syarat.map((s) => s.nilaiKonversi);
		const syaratHasil = syaratSubResult(syaratScores);

		const jabatan = asn.jabatanId ? await repos.jabatan.get(asn.jabatanId) : null;
		const agregasi = await agregasiService(repos).getAgregasiForPenugasan(penugasanId);

		return {
			penugasanId,
			inputLocked: penugasan.inputLocked,
			asn: { id: asn.id, nip: asn.nip, nama: asn.nama, jabatanId: asn.jabatanId, jabatanNama: jabatan?.nama ?? null },
			asnSnapshot: penugasan.asnSnapshot,
			snapshot,
			nilai: { kompetensi: kompetensiWithDeskripsi, diklat: diklatWithDeskripsi, syarat: syaratWithDeskripsi },
			hasilDimensi: {
				bidang: bidangHasil,
				manajerial: manajerialHasil,
				'360': tigaEnamNolHasil,
				diklat: diklatHasil,
				syarat: syaratHasil
			},
			agregasi
		};
	}

	async function saveDraft(penugasanId: string, body: SavePenilaian): Promise<AssessmentContext> {
		const penugasan = await repos.penugasan.get(penugasanId);
		if (penugasan.status === 'disubmit') throw validation('Penugasan sudah disubmit dan tidak dapat diubah');

		const snapshot = await repos.standar.get(penugasan.standarSnapshotId);
		const existing = await repos.penilaian.listKompetensi(penugasanId);

		for (const item of body.kompetensi) {
			if (penugasan.inputLocked) {
				const prev = existing.find((r) => r.kompetensiId === item.kompetensiId && r.kategori === item.kategori);
				if (prev && prev.skor !== item.skor) {
					throw validation(`Nilai input kompetensi ${item.kompetensiId} terkunci setelah submit`);
				}
			}
			await repos.penilaian.upsertKompetensi({ ...recomputeKompetensi(snapshot, item), penugasanId });
		}
		for (const item of body.diklat) {
			await repos.penilaian.upsertDiklat({ ...recomputeDiklat(snapshot, item), penugasanId });
		}
		for (const item of body.syarat) {
			await repos.penilaian.upsertSyarat({ ...recomputeSyarat(snapshot, penugasan.asnSnapshot, item), penugasanId });
		}

		return buildContext(penugasanId);
	}

	async function requiredMissing(penugasanId: string): Promise<string[]> {
		const penugasan = await repos.penugasan.get(penugasanId);
		const snapshot = await repos.standar.get(penugasan.standarSnapshotId);
		const [rowsK, rowsD, rowsS, manajerial, tigaEnamNol, potensi] = await Promise.all([
			repos.penilaian.listKompetensi(penugasanId),
			repos.penilaian.listDiklat(penugasanId),
			repos.penilaian.listSyarat(penugasanId),
			repos.kompetensi.listByKategori('manajerial'),
			repos.kompetensi.listByKategori('360'),
			repos.penilaian.getPotensi(penugasanId)
		]);
		return missingRequiredItems({
			bidangs: snapshot.bidangs,
			diklats: snapshot.diklats,
			syarats: snapshot.syarats,
			kompetensiRows: rowsK,
			diklatRows: rowsD,
			syaratRows: rowsS,
			manajerial,
			tigaEnamNol,
			potensi
		});
	}

	async function submit(penugasanId: string): Promise<Penugasan> {
		const penugasan = await repos.penugasan.get(penugasanId);
		if (penugasan.status === 'disubmit') throw validation('Penugasan sudah disubmit');
		const missing = await requiredMissing(penugasanId);
		if (missing.length > 0) {
			throw validation(`Masih ada item penilaian yang belum diisi: ${missing.join(', ')}`);
		}
		const updated = await repos.penugasan.update(penugasanId, { status: 'disubmit', inputLocked: false });
		await sesiService(repos).maybeAdvanceToMenunggu(penugasan.sesiId);
		return updated;
	}

	async function getHasilForAsn(asnId: string): Promise<HasilSesi[]> {
		const penugasans = await repos.penugasan.listByAsn(asnId);
		if (penugasans.length === 0) return [];
		const sesiIds = [...new Set(penugasans.map((p) => p.sesiId))];
		const sesiMap = new Map((await repos.sesi.getMany(sesiIds)).map((s) => [s.id, s]));
		const inScope = penugasans.filter((p) => sesiMap.get(p.sesiId)!.status === 'selesai');
		const ids = inScope.map((p) => p.id);
		const agregasiSvc = agregasiService(repos);
		const [kompetensiMap, diklatMap, syaratMap, potensiMap, agregasiMap] = await Promise.all([
			repos.penilaian.listKompetensiFor(ids),
			repos.penilaian.listDiklatFor(ids),
			repos.penilaian.listSyaratFor(ids),
			repos.penilaian.listPotensiFor(ids),
			agregasiSvc.getAgregasiForPenugasans(ids)
		]);

		const hasil: HasilSesi[] = [];
		for (const p of inScope) {
			const sesi = sesiMap.get(p.sesiId)!;
			const rowsK = kompetensiMap.get(p.id) ?? [];
			const rowsD = diklatMap.get(p.id) ?? [];
			const rowsS = syaratMap.get(p.id) ?? [];
			const potensi = potensiMap.get(p.id) ?? null;
			const agregasi = agregasiMap.get(p.id)!;

			hasil.push({
				sesiId: sesi.id,
				sesiNama: sesi.nama,
				status: sesi.status,
				kategoriPotensi: agregasi.kategoriPotensi,
				box: agregasi.box,
				skor: {
					bidang: sumNilaiKonversi(rowsK.filter((r) => r.kategori === 'bidang')),
					manajerial: sumNilaiKonversi(rowsK.filter((r) => r.kategori === 'manajerial')),
					'360': sumNilaiKonversi(rowsK.filter((r) => r.kategori === '360')),
					diklat: sumNilaiKonversi(rowsD),
					syarat: sumNilaiKonversi(rowsS),
					potensi: potensi?.skor ?? null,
					final: agregasi.final
				}
			});
		}
		return hasil;
	}

	return { buildContext, saveDraft, submit, getHasilForAsn };
}
