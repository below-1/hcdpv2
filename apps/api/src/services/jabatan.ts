import type { Repositories } from '../boundary/ports';
import { conflict } from '../boundary/errors';

export function jabatanService(repos: Repositories) {
	return {
		async list() {
			return repos.jabatan.list();
		},
		async listAutoCreated() {
			return repos.jabatan.list({ autoCreated: true });
		},
		async get(id: string) {
			return repos.jabatan.get(id);
		},
		async create(input: { kode: string; nama: string; kelompokJabatanId?: string | null }) {
			const existing = await repos.jabatan.findByNamaNormalized(input.nama);
			if (existing) throw conflict(`Jabatan "${input.nama}" sudah ada`);
			return repos.jabatan.create({
				kode: input.kode,
				nama: input.nama,
				kelompokJabatanId: input.kelompokJabatanId ?? null
			});
		},
		async update(id: string, input: { nama?: string; kelompokJabatanId?: string | null }) {
			const confirmed = input.nama !== undefined || input.kelompokJabatanId !== undefined;
			return repos.jabatan.update(id, { ...input, autoCreated: confirmed ? false : undefined });
		}
	};
}
