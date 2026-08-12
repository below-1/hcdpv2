import type {
	ASN,
	Jabatan,
	Kompetensi,
	PenilaianDiklat,
	PenilaianKompetensi,
	PenilaianPotensi,
	PenilaianSyarat,
	Pengguna,
	Penugasan,
	Standar
} from '@hcdp/domain';
import { isDiklatEmpty, isSyaratEmpty } from '@hcdp/domain';
import type { PenugasanListItem } from '@hcdp/contract';
import type { Repositories } from '../boundary/ports';
import { blocked, conflict, validation } from '../boundary/errors';

interface ListContext {
	asnById: Map<string, ASN>;
	penggunaById: Map<string, Pengguna>;
	jabatanById: Map<string, Jabatan>;
	standarById: Map<string, Standar>;
	manajerial: Kompetensi[];
	tigaEnamNol: Kompetensi[];
	kompetensiByPenugasan: Map<string, PenilaianKompetensi[]>;
	diklatByPenugasan: Map<string, PenilaianDiklat[]>;
	syaratByPenugasan: Map<string, PenilaianSyarat[]>;
	potensiByPenugasan: Map<string, PenilaianPotensi>;
}

async function buildListContext(repos: Repositories, items: Penugasan[]): Promise<ListContext> {
	if (items.length === 0) {
		return {
			asnById: new Map(),
			penggunaById: new Map(),
			jabatanById: new Map(),
			standarById: new Map(),
			manajerial: [],
			tigaEnamNol: [],
			kompetensiByPenugasan: new Map(),
			diklatByPenugasan: new Map(),
			syaratByPenugasan: new Map(),
			potensiByPenugasan: new Map()
		};
	}
	const ids = items.map((p) => p.id);
	const asnIds = [...new Set(items.map((p) => p.asnId))];
	const penggunaIds = [...new Set(items.map((p) => p.penilaiId))];
	const standarIds = [...new Set(items.map((p) => p.standarSnapshotId))];

	const [asns, penggunas, standars, kompetensiList] = await Promise.all([
		repos.asn.getMany(asnIds),
		repos.pengguna.getMany(penggunaIds),
		repos.standar.getMany(standarIds),
		repos.kompetensi.list()
	]);

	const jabatanIds = [...new Set(asns.map((a) => a.jabatanId).filter((id): id is string => id !== null))];
	const jabatans = jabatanIds.length > 0 ? await repos.jabatan.getMany(jabatanIds) : [];

	const [kompetensiByPenugasan, diklatByPenugasan, syaratByPenugasan, potensiByPenugasan] = await Promise.all([
		repos.penilaian.listKompetensiFor(ids),
		repos.penilaian.listDiklatFor(ids),
		repos.penilaian.listSyaratFor(ids),
		repos.penilaian.listPotensiFor(ids)
	]);

	return {
		asnById: new Map(asns.map((a) => [a.id, a])),
		penggunaById: new Map(penggunas.map((g) => [g.id, g])),
		jabatanById: new Map(jabatans.map((j) => [j.id, j])),
		standarById: new Map(standars.map((st) => [st.id, st])),
		manajerial: kompetensiList.filter((k) => k.kategori === 'manajerial'),
		tigaEnamNol: kompetensiList.filter((k) => k.kategori === '360'),
		kompetensiByPenugasan,
		diklatByPenugasan,
		syaratByPenugasan,
		potensiByPenugasan
	};
}

function progresFromContext(ctx: ListContext, p: Penugasan): PenugasanListItem['progres'] {
	const snapshot = ctx.standarById.get(p.standarSnapshotId)!;
	const rowsK = ctx.kompetensiByPenugasan.get(p.id) ?? [];
	const rowsD = ctx.diklatByPenugasan.get(p.id) ?? [];
	const rowsS = ctx.syaratByPenugasan.get(p.id) ?? [];
	const potensi = ctx.potensiByPenugasan.get(p.id) ?? null;
	return {
		bidang: snapshot.bidangs.every((b) => rowsK.some((r) => r.kategori === 'bidang' && r.kompetensiId === b.kompetensiId && r.label !== null)),
		manajerial: ctx.manajerial.every((m) => rowsK.some((r) => r.kategori === 'manajerial' && r.kompetensiId === m.id && r.label !== null)),
		'360': ctx.tigaEnamNol.every((t) => rowsK.some((r) => r.kategori === '360' && r.kompetensiId === t.id && r.label !== null)),
		diklat: snapshot.diklats.filter((d) => !isDiklatEmpty(d)).every((d) => rowsD.some((r) => r.jenis === d.jenis && r.skalaNilai !== null)),
		syarat: snapshot.syarats.filter((s) => !isSyaratEmpty(s)).every((s) => rowsS.some((r) => r.item === s.item && r.skalaNilai !== null)),
		potensi: potensi !== null
	};
}

function toListItemFromContext(ctx: ListContext, p: Penugasan): PenugasanListItem {
	const asn = ctx.asnById.get(p.asnId)!;
	const penilai = ctx.penggunaById.get(p.penilaiId)!;
	const jabatan = asn.jabatanId ? ctx.jabatanById.get(asn.jabatanId) ?? null : null;
	return {
		id: p.id,
		sesiId: p.sesiId,
		standarSnapshotId: p.standarSnapshotId,
		asnSnapshot: p.asnSnapshot,
		status: p.status,
		inputLocked: p.inputLocked,
		asn: { id: asn.id, nip: asn.nip, nama: asn.nama, jabatanId: asn.jabatanId, jabatanNama: jabatan?.nama ?? null },
		penilai: { id: penilai.id, nama: penilai.nama, role: penilai.role },
		progres: progresFromContext(ctx, p)
	};
}

export function penugasanService(repos: Repositories) {
	return {
		async list(sesiId: string): Promise<Penugasan[]> {
			return repos.penugasan.list(sesiId);
		},
		async listItems(sesiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.list(sesiId);
			const ctx = await buildListContext(repos, items);
			return items.map((p) => toListItemFromContext(ctx, p));
		},
		async listItemsByPenilai(penilaiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.listByPenilai(penilaiId);
			const ctx = await buildListContext(repos, items);
			return items.map((p) => toListItemFromContext(ctx, p));
		},
		async listItemsByPenilaiInSesi(sesiId: string, penilaiId: string): Promise<PenugasanListItem[]> {
			const items = await repos.penugasan.listByPenilai(penilaiId);
			const filtered = items.filter((p) => p.sesiId === sesiId);
			const ctx = await buildListContext(repos, filtered);
			return filtered.map((p) => toListItemFromContext(ctx, p));
		},
		async item(id: string): Promise<PenugasanListItem> {
			const penugasan = await repos.penugasan.get(id);
			const ctx = await buildListContext(repos, [penugasan]);
			return toListItemFromContext(ctx, penugasan);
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
