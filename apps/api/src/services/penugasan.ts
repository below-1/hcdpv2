import type { Penugasan } from '@hcdp/domain';
import type { PenugasanListItem } from '@hcdp/contract';
import type { Repositories } from '../boundary/ports';
import { blocked, conflict, validation } from '../boundary/errors';
import { isDiklatEmpty, isSyaratEmpty } from './standar-utils';

async function progresFor(repos: Repositories, p: Penugasan): Promise<PenugasanListItem['progres']> {
	const snapshot = await repos.standar.get(p.standarSnapshotId);
	const [rowsK, rowsD, rowsS, manajerial, tigaEnamNol, potensi] = await Promise.all([
		repos.penilaian.listKompetensi(p.id),
		repos.penilaian.listDiklat(p.id),
		repos.penilaian.listSyarat(p.id),
		repos.kompetensi.listByKategori('manajerial'),
		repos.kompetensi.listByKategori('360'),
		repos.penilaian.getPotensi(p.id)
	]);
	return {
		bidang: snapshot.bidangs.every((b) => rowsK.some((r) => r.kategori === 'bidang' && r.kompetensiId === b.kompetensiId && r.label !== null)),
		manajerial: manajerial.every((m) => rowsK.some((r) => r.kategori === 'manajerial' && r.kompetensiId === m.id && r.label !== null)),
		'360': tigaEnamNol.every((t) => rowsK.some((r) => r.kategori === '360' && r.kompetensiId === t.id && r.label !== null)),
		diklat: snapshot.diklats.filter((d) => !isDiklatEmpty(d)).every((d) => rowsD.some((r) => r.jenis === d.jenis && r.skalaNilai !== null)),
		syarat: snapshot.syarats.filter((s) => !isSyaratEmpty(s)).every((s) => rowsS.some((r) => r.item === s.item && r.skalaNilai !== null)),
		potensi: potensi !== null
	};
}

async function toListItem(repos: Repositories, p: Penugasan): Promise<PenugasanListItem> {
	const [asn, penilai] = await Promise.all([repos.asn.get(p.asnId), repos.pengguna.get(p.penilaiId)]);
	const jabatan = asn.jabatanId ? await repos.jabatan.get(asn.jabatanId) : null;
	const progres = await progresFor(repos, p);
	return {
		id: p.id,
		sesiId: p.sesiId,
		standarSnapshotId: p.standarSnapshotId,
		asnSnapshot: p.asnSnapshot,
		status: p.status,
		inputLocked: p.inputLocked,
		asn: { id: asn.id, nip: asn.nip, nama: asn.nama, jabatanId: asn.jabatanId, jabatanNama: jabatan?.nama ?? null },
		penilai: { id: penilai.id, nama: penilai.nama, role: penilai.role },
		progres
	};
}

export function penugasanService(repos: Repositories) {
	return {
		async list(sesiId: string): Promise<Penugasan[]> {
			return repos.penugasan.list(sesiId);
		},
		async listItems(sesiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.list(sesiId);
			return Promise.all(items.map((p) => toListItem(repos, p)));
		},
		async listItemsByPenilai(penilaiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.listByPenilai(penilaiId);
			return Promise.all(items.map((p) => toListItem(repos, p)));
		},
		async listItemsByPenilaiInSesi(sesiId: string, penilaiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.listByPenilai(penilaiId);
			const filtered = items.filter((p) => p.sesiId === sesiId);
			return Promise.all(filtered.map((p) => toListItem(repos, p)));
		},
		async item(id: string): Promise<PenugasanListItem> {
			return toListItem(repos, await repos.penugasan.get(id));
		},
		async create(input: { sesiId: string; asnId: string; penilaiId: string }): Promise<Penugasan> {
			const sesi = await repos.sesi.get(input.sesiId);
			if (sesi.status === 'selesai' || sesi.status === 'menunggu_finalisasi') {
				throw validation('Sesi tidak menerima penugasan baru');
			}
			const asn = await repos.asn.get(input.asnId);
			const penilai = await repos.pengguna.get(input.penilaiId);
			if (penilai.role !== 'penilai') {
				throw validation('Penilai harus berperan penilai');
			}

			const existing = await repos.penugasan.list(input.sesiId);
			if (existing.some((p) => p.asnId === input.asnId)) {
				throw conflict('ASN sudah ditugaskan dalam sesi ini');
			}

			if (!asn.jabatanId) {
				throw blocked('ASN tidak memiliki jabatan', { asnId: asn.id, jabatanId: null });
			}
			const active = await repos.standar.getActiveForJabatan(asn.jabatanId);
			if (!active) {
				throw blocked('ASN belum memiliki standar aktif', { asnId: asn.id, jabatanId: asn.jabatanId });
			}

			const penugasan: Penugasan = {
				id: crypto.randomUUID(),
				sesiId: input.sesiId,
				asnId: asn.id,
				penilaiId: penilai.id,
				standarSnapshotId: active.id,
				asnSnapshot: {
					pangkat: asn.pangkat,
					golonganRuang: asn.golonganRuang,
					pendidikanTerakhir: asn.pendidikanTerakhir,
					bidangKeilmuan: asn.bidangKeilmuan,
					pengalamanJabatan: asn.pengalamanJabatan,
					kategoriNilaiSKP: asn.kategoriNilaiSKP,
					predikatKinerja: asn.predikatKinerja,
					diklatTeknis: asn.diklatTeknis,
					diklatManajerial: asn.diklatManajerial,
					diklatFungsional: asn.diklatFungsional
				},
				status: 'belum',
				inputLocked: false
			};
			return repos.penugasan.create(penugasan);
		},
		async updatePenilai(id: string, penilaiId: string): Promise<Penugasan> {
			const penugasan = await repos.penugasan.get(id);
			if (penugasan.status !== 'belum') {
				throw validation('Penilai hanya dapat diganti sebelum submit');
			}
			const penilai = await repos.pengguna.get(penilaiId);
			if (penilai.role !== 'penilai') {
				throw validation('Penilai harus berperan penilai');
			}
			return repos.penugasan.update(id, { penilaiId });
		},
		async delete(id: string): Promise<void> {
			const penugasan = await repos.penugasan.get(id);
			if (penugasan.status !== 'belum') {
				throw validation('Penugasan hanya dapat dihapus sebelum submit');
			}
			await repos.penugasan.delete(id);
		},
		async reopen(id: string): Promise<Penugasan> {
			const penugasan = await repos.penugasan.get(id);
			if (penugasan.status !== 'disubmit') {
				throw validation('Hanya penugasan yang sudah disubmit yang dapat dibuka kembali');
			}
			return repos.penugasan.update(id, { status: 'belum', inputLocked: true });
		}
	};
}
