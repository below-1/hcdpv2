import type { StatusPenugasan, StatusSesi } from '../enums';

export function canTransition(current: StatusSesi, target: StatusSesi): boolean {
	if (target !== 'draft' && target !== 'aktif') return false;
	return current === 'draft' || current === 'aktif';
}

export function canUpdateBobot(status: StatusSesi): boolean {
	return status !== 'menunggu_finalisasi' && status !== 'selesai';
}

export function canFinalize(status: StatusSesi): boolean {
	return status === 'menunggu_finalisasi';
}

export function nextStatusAfterSubmit(assignments: StatusPenugasan[]): StatusSesi | null {
	if (assignments.length > 0 && assignments.every((a) => a === 'disubmit')) return 'menunggu_finalisasi';
	return null;
}
