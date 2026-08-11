import type { ItemSyarat } from '../enums';

export const DIMENSI_MAX_POIN = {
	bidang: 3,
	manajerial: 4,
	'360': 4,
	diklat: 4
} as const;

export type DimensiMaxPoin = keyof typeof DIMENSI_MAX_POIN;

export const SYARAT_ITEM_MAX_POIN: Record<ItemSyarat, number> = {
	pengalaman: 25,
	bidangIlmu: 25,
	pangkat: 30,
	jenjangPendidikan: 20,
	predikatSKP: 30
};
