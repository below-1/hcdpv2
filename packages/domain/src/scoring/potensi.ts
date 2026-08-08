import { POTENSI_ITEM_KEYS, type PotensiItemKey } from '../enums';

export function scorePotensi(items: Partial<Record<PotensiItemKey, number>>): {
	skor: number;
	isValid: boolean;
	invalidKeys: PotensiItemKey[];
} {
	const invalidKeys: PotensiItemKey[] = [];
	let sum = 0;

	for (const key of POTENSI_ITEM_KEYS) {
		const val = items[key];
		if (val === undefined || val === null || !Number.isInteger(val) || val < 0 || val > 100) {
			invalidKeys.push(key);
		} else {
			sum += val;
		}
	}

	const isValid = invalidKeys.length === 0;
	const skor = isValid ? sum / POTENSI_ITEM_KEYS.length : 0;

	return {
		skor,
		isValid,
		invalidKeys
	};
}
