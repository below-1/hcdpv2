import type { Standar, StandarDiklat, StandarKompetensi, StandarKompetensiOverride, StandarSyarat } from '@hcdp/domain';
import type { Repositories } from '../domain/ports';
import type { StandarUpdate } from '@hcdp/contract';

function cloneStandar(active: Standar, versi: number, createdAt: string): Standar {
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

const JENIS_LIST = ['teknis', 'manajerial', 'fungsional'] as const;
const ITEM_LIST = ['pengalaman', 'pangkat', 'jenjangPendidikan', 'bidangIlmu', 'predikatSKP'] as const;

export function standarService(repos: Repositories) {
	return {
		async list(jabatanId?: string) {
			return repos.standar.list(jabatanId);
		},
		async get(id: string) {
			return repos.standar.get(id);
		},
		async create(input: { jabatanId: string; copyFromActive?: boolean }) {
			const jabatan = await repos.jabatan.get(input.jabatanId);
			const versi = await repos.standar.nextVersi(jabatan.id);
			const active = input.copyFromActive !== false ? await repos.standar.getActiveForJabatan(jabatan.id) : null;

			if (active) {
				return repos.standar.create(cloneStandar(active, versi, new Date().toISOString()));
			}

			const id = crypto.randomUUID();
			const now = new Date().toISOString();
			const [bidangs, manajerial, tigaEnamNol] = await Promise.all([
				repos.kompetensi.listByKategori('bidang'),
				repos.kompetensi.listByKategori('manajerial'),
				repos.kompetensi.listByKategori('360')
			]);
			const kelompok = jabatan.kelompokJabatanId ? await repos.kelompokJabatan.get(jabatan.kelompokJabatanId) : null;

			const standar: Standar = {
				id,
				jabatanId: jabatan.id,
				versi,
				aktif: false,
				ikhtisar: null,
				urusanPemerintah: null,
				createdAt: now,
				bidangs: bidangs.map<StandarKompetensi>((b) => ({
					id: crypto.randomUUID(),
					standarId: id,
					kompetensiId: b.id,
					levelWajib: 'CUKUP'
				})),
				diklats: JENIS_LIST.map<StandarDiklat>((jenis) => ({
					id: crypto.randomUUID(),
					standarId: id,
					jenis,
					modeKonten: 'daftar',
					daftar: [],
					deskripsi: null,
					kepentingan: 'Penting'
				})),
				syarats: ITEM_LIST.map<StandarSyarat>((item) => ({
					id: crypto.randomUUID(),
					standarId: id,
					item,
					nilai: '',
					kepentingan: 'Penting'
				})),
				overrides: (kelompok?.defaultKompetensi ?? []).map<StandarKompetensiOverride>((kk) => ({
					id: crypto.randomUUID(),
					standarId: id,
					kompetensiId: kk.kompetensiId,
					kategori: kk.kategori,
					nilaiStandard: kk.nilaiStandard
				}))
			};
			return repos.standar.create(standar);
		},
		async update(id: string, input: StandarUpdate) {
			const patches: Partial<Standar> = {};
			if (input.ikhtisar !== undefined) patches.ikhtisar = input.ikhtisar;
			if (input.urusanPemerintah !== undefined) patches.urusanPemerintah = input.urusanPemerintah;
			if (input.bidangs) {
				patches.bidangs = input.bidangs.map((b) => ({ id: crypto.randomUUID(), standarId: id, ...b }));
			}
			if (input.diklats) {
				patches.diklats = input.diklats.map((d) => ({
					id: crypto.randomUUID(),
					standarId: id,
					daftar: d.daftar ?? [],
					deskripsi: d.deskripsi ?? null,
					...d
				}));
			}
			if (input.syarats) {
				patches.syarats = input.syarats.map((s) => ({ id: crypto.randomUUID(), standarId: id, ...s }));
			}
			if (input.overrides) {
				patches.overrides = input.overrides.map((o) => ({ id: crypto.randomUUID(), standarId: id, ...o }));
			}
			return repos.standar.update(id, patches);
		},
		async activate(id: string) {
			return repos.standar.activate(id);
		}
	};
}
