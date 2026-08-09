import type { Sesi } from '@hcdp/domain';
import type { Repositories } from '../boundary/ports';
import { validation } from '../boundary/errors';

export function sesiService(repos: Repositories) {
	return {
		async list(): Promise<Sesi[]> {
			return repos.sesi.list();
		},
		async get(id: string): Promise<Sesi> {
			return repos.sesi.get(id);
		},
		async create(input: { nama: string; periode: string | null }): Promise<Sesi> {
			return repos.sesi.create(input);
		},
		async setStatus(id: string, status: Sesi['status']): Promise<Sesi> {
			const sesi = await repos.sesi.get(id);
			if (status === 'aktif' || status === 'draft') {
				if (sesi.status !== 'draft' && sesi.status !== 'aktif') {
					throw validation(`Tidak dapat mengubah status sesi dari "${sesi.status}" ke "${status}"`);
				}
				return repos.sesi.update(id, { status });
			}
			throw validation('Status sesi hanya dapat diubah antara draft dan aktif lewat PATCH');
		},
		async updateBobot(id: string, bobotDimensi: Sesi['bobotDimensi']): Promise<Sesi> {
			const sesi = await repos.sesi.get(id);
			if (sesi.status === 'menunggu_finalisasi' || sesi.status === 'selesai') {
				throw validation(`Tidak dapat mengubah bobot dimensi pada sesi berstatus "${sesi.status}"`);
			}
			return repos.sesi.update(id, { bobotDimensi });
		},
		async maybeAdvanceToMenunggu(sesiId: string): Promise<Sesi> {
			const sesi = await repos.sesi.get(sesiId);
			if (sesi.status !== 'aktif') return sesi;
			const assignments = await repos.penugasan.list(sesiId);
			if (assignments.length > 0 && assignments.every((a) => a.status === 'disubmit')) {
				return repos.sesi.update(sesiId, { status: 'menunggu_finalisasi' });
			}
			return sesi;
		},
		async finalize(id: string): Promise<Sesi> {
			const sesi = await repos.sesi.get(id);
			if (sesi.status !== 'menunggu_finalisasi') {
				throw validation('Sesi harus berstatus menunggu_finalisasi sebelum difinalisasi');
			}
			return repos.sesi.update(id, { status: 'selesai', finalizedAt: new Date().toISOString() });
		}
	};
}
