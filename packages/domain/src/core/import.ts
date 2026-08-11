import type { StatusImportBatch } from '../enums';

export function deriveImportStatus(total: number, failed: number): StatusImportBatch {
	if (failed === total) return 'gagal';
	if (failed > 0) return 'sebagian';
	return 'berhasil';
}

export function isValidNip(nip: string): boolean {
	return nip.trim().length > 0;
}
