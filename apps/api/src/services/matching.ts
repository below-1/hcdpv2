import type { Jabatan } from '@hcdp/domain';
import type { JabatanRepo } from '../boundary/ports';

export function normalize(nama: string): string {
	return nama.trim().toLowerCase().replace(/\s+/g, ' ');
}

type JabatanCreateRepo = Pick<JabatanRepo, 'create' | 'maxKode'>;

export async function matchJabatan(
	repo: JabatanCreateRepo,
	nama: string,
	autoCreatedList: Jabatan[],
	jabatanByNama: Map<string, Jabatan>
): Promise<Jabatan> {
	const normalized = normalize(nama);
	if (!normalized) throw new Error('Nama jabatan kosong');

	const existing = jabatanByNama.get(normalized);
	if (existing) return existing;

	const created = await repo.create({ kode: String((await repo.maxKode()) + 1), nama, kelompokJabatanId: null, autoCreated: true });
	autoCreatedList.push(created);
	jabatanByNama.set(normalized, created);
	return created;
}
