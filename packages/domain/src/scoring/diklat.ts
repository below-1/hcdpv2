import type { SkalaDiklat } from '../enums';

export function diklatNilai(skala: SkalaDiklat | null): number {
	switch (skala) {
		case 'Sesuai':
			return 4;
		case 'Relevan':
			return 3;
		case 'Tidak Sesuai':
			return 1;
		case 'something wrong':
			return 1;
		default:
			return 0;
	}
}
