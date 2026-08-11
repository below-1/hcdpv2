import type { Sesi } from '@hcdp/domain';
import { canFinalize, canTransition, canUpdateBobot, nextStatusAfterSubmit } from '@hcdp/domain';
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
			if (!canTransition(sesi.status, status)) {
				throw validation(`Tidak dapat mengubah status sesi dari "${sesi.status}" ke "${status}"`);
			}
			return repos.sesi.update(id, { status });
		},
		async updateBobot(id: string, bobotDimensi: Sesi['bobotDimensi']): Promise<Sesi> {
			const sesi = await repos.sesi.get(id);
			if (!canUpdateBobot(sesi.status)) {
				throw validation(`Tidak dapat mengubah bobot dimensi pada sesi berstatus "${sesi.status}"`);
			}
			return repos.sesi.update(id, { bobotDimensi });
		},
		async maybeAdvanceToMenunggu(sesiId: string): Promise<Sesi> {
			const sesi = await repos.sesi.get(sesiId);
			if (sesi.status !== 'aktif') return sesi;
			const assignments = await repos.penugasan.list(sesiId);
			const next = nextStatusAfterSubmit(assignments.map((a) => a.status));
			if (next) {
				return repos.sesi.update(sesiId, { status: next });
			}
			return sesi;
		},
		async finalize(id: string): Promise<Sesi> {
			const sesi = await repos.sesi.get(id);
			if (!canFinalize(sesi.status)) {
				throw validation('Sesi harus berstatus menunggu_finalisasi sebelum difinalisasi');
			}
			return repos.sesi.update(id, { status: 'selesai', finalizedAt: new Date().toISOString() });
		}
	};
}
