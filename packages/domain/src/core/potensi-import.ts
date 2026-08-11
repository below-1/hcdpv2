import { POTENSI_ITEM_KEYS } from '../enums';

export interface PotensiHeaderCheck {
	ok: boolean;
	nipIndex: number;
	keyIndices: Record<string, number>;
	missingKeys: string[];
}

export function parsePotensiHeader(header: string[]): PotensiHeaderCheck {
	const upper = header.map((h) => h.trim().toUpperCase());
	const nipIndex = upper.findIndex((h) => h === 'NIP');
	const keyIndices: Record<string, number> = {};
	const missingKeys: string[] = [];
	for (const key of POTENSI_ITEM_KEYS) {
		const idx = upper.indexOf(key);
		if (idx === -1) {
			missingKeys.push(key);
		} else {
			keyIndices[key] = idx;
		}
	}
	return { ok: nipIndex !== -1 && missingKeys.length === 0, nipIndex, keyIndices, missingKeys };
}

export function parsePotensiValue(raw: string): { ok: boolean; value?: number } {
	const num = parseInt(raw, 10);
	if (isNaN(num) || num < 0 || num > 100) return { ok: false };
	return { ok: true, value: num };
}
