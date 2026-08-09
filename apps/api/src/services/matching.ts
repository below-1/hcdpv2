import type { Jabatan } from '@hcdp/domain';
import type { JabatanRepo } from '../boundary/ports';

export function normalize(nama: string): string {
	return nama.trim().toLowerCase().replace(/\s+/g, ' ');
}

async function nextJabatanKode(repo: JabatanRepo): Promise<string> {
	const all = await repo.list();
	const nums = all.map((j) => Number(j.kode)).filter((n) => Number.isInteger(n));
	return String((nums.length > 0 ? Math.max(...nums) : 0) + 1);
}

export async function matchJabatan(repo: JabatanRepo, nama: string, autoCreatedList: Jabatan[]): Promise<Jabatan> {
	const normalized = normalize(nama);
	if (!normalized) throw new Error('Nama jabatan kosong');

	const existing = await repo.findByNamaNormalized(nama);
	if (existing) return existing;

	const created = await repo.create({ kode: await nextJabatanKode(repo), nama, kelompokJabatanId: null, autoCreated: true });
	autoCreatedList.push(created);
	return created;
}
