import { describe, expect, test } from 'bun:test';
import { DIMENSI_MAX_POIN, SYARAT_ITEM_MAX_POIN } from './constants';

describe('core/constants', () => {
	test('DIMENSI_MAX_POIN maps each scoring dimension to its max label value', () => {
		expect(DIMENSI_MAX_POIN).toEqual({ bidang: 3, manajerial: 4, '360': 4, diklat: 4 });
	});

	test('SYARAT_ITEM_MAX_POIN covers every syarat item with its max point value', () => {
		expect(SYARAT_ITEM_MAX_POIN).toEqual({
			pengalaman: 25,
			bidangIlmu: 25,
			pangkat: 30,
			jenjangPendidikan: 20,
			predikatSKP: 30
		});
	});
});
