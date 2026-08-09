import type { KelompokJabatan, KelompokKompetensi } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';
import { conflict } from '../boundary/errors';

export interface KelompokJabatanWithCount extends KelompokJabatan {
	jumlahJabatan: number;
}

export function kelompokService(repos: Repositories) {
	async function withCount(k: KelompokJabatan): Promise<KelompokJabatanWithCount> {
		const jabatans = await repos.jabatan.list();
		return { ...k, jumlahJabatan: jabatans.filter((j) => j.kelompokJabatanId === k.id).length };
	}

	return {
		async list(): Promise<KelompokJabatanWithCount[]> {
			const kelompok = await repos.kelompokJabatan.list();
			return Promise.all(kelompok.map(withCount));
		},
		async get(id: string): Promise<KelompokJabatanWithCount> {
			return withCount(await repos.kelompokJabatan.get(id));
		},
		async create(input: { nama: string }) {
			return repos.kelompokJabatan.create(input);
		},
		async update(id: string, input: { nama: string }) {
			return repos.kelompokJabatan.update(id, input);
		},
		async delete(id: string) {
			const jabatans = await repos.jabatan.list();
			if (jabatans.some((j) => j.kelompokJabatanId === id)) {
				throw conflict('Kelompok jabatan masih digunakan oleh jabatan');
			}
			await repos.kelompokJabatan.delete(id);
		},
		async setDefaultKompetensi(id: string, kompetensi: KelompokKompetensi[]) {
			for (const k of kompetensi) {
				await repos.kompetensi.get(k.kompetensiId);
			}
			return repos.kelompokJabatan.setDefaultKompetensi(id, kompetensi);
		}
	};
}
