import type { StandarDiklat, StandarSyarat } from '@hcdp/domain';

export function isDiklatEmpty(d: StandarDiklat): boolean {
	return d.modeKonten === 'daftar' ? d.daftar.length === 0 : !(d.deskripsi ?? '').trim();
}

export function isSyaratEmpty(s: StandarSyarat): boolean {
	return s.nilai.trim() === '';
}
