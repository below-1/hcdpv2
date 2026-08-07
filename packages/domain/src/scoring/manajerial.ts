import type { LabelManajerial } from '../enums';

export function compareManajerial(nilaiASN: number, nilaiStandard: number): LabelManajerial {
	if (nilaiASN > nilaiStandard) return 'Diatas Standar';
	if (nilaiASN === nilaiStandard) return 'Sesuai Standar';
	return 'Dibawah Standar';
}

export function manajerialNilai(label: LabelManajerial | 'something wrong' | null): number {
	switch (label) {
		case 'Diatas Standar':
			return 4;
		case 'Sesuai Standar':
			return 3;
		case 'Dibawah Standar':
			return 1;
		default:
			return 0;
	}
}
