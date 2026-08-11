import type { Standar } from '@hcdp/domain';
import { cloneStandar, createStandarTemplate } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';
import type { StandarUpdate } from '@hcdp/contract';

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
			const bidangs = await repos.kompetensi.listByKategori('bidang');
			const kelompok = jabatan.kelompokJabatanId ? await repos.kelompokJabatan.get(jabatan.kelompokJabatanId) : null;

			const standar = createStandarTemplate({
				id,
				jabatanId: jabatan.id,
				versi,
				createdAt: now,
				bidangKompetensi: bidangs,
				defaultKompetensi: kelompok?.defaultKompetensi ?? []
			});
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
