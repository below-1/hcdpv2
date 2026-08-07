import { LEVEL_BIDANG_ORDER } from '../enums';
import type { LabelBidang, LevelBidang } from '../enums';

export function compareBidang(nilaiASN: LevelBidang, levelWajib: LevelBidang): LabelBidang {
	const selisih = LEVEL_BIDANG_ORDER.indexOf(nilaiASN) - LEVEL_BIDANG_ORDER.indexOf(levelWajib);
	if (selisih > 0) return 'Diatas Standar';
	if (selisih === 0) return 'Sesuai Standar';
	if (selisih === -1) return 'Dibawah Standar -1';
	if (selisih === -2) return 'Dibawah Standar -2';
	return 'Dibawah Standar -3';
}

export function bidangNilai(label: LabelBidang | 'something wrong' | null): number {
	switch (label) {
		case 'Diatas Standar':
			return 3;
		case 'Sesuai Standar':
			return 2.5;
		case 'Dibawah Standar -1':
			return 2;
		case 'Dibawah Standar -2':
			return 1.5;
		case 'Dibawah Standar -3':
			return 1;
		default:
			return 0;
	}
}
