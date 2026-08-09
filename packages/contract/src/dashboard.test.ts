import { describe, expect, it } from 'bun:test';
import { dashboardResponseSchema } from './dashboard';

const base = {
	jumlahAsn: 10,
	sesiAktif: 2,
	penugasanDisubmit: 5,
	menungguFinalisasi: 1,
	sesiTerbaru: [
		{
			id: 'se-1',
			nama: 'Sesi 2026-1',
			periode: null,
			status: 'aktif',
			progres: { total: 3, disubmit: 2 }
		}
	]
};

describe('dashboardResponseSchema', () => {
	it('validates distribusiBox', () => {
		const payload = {
			...base,
			distribusiBox: [
				{ box: 1, jumlah: 1 },
				{ box: 5, jumlah: 4 },
				{ box: 9, jumlah: 2 }
			]
		};
		expect(dashboardResponseSchema.safeParse(payload).success).toBe(true);
	});

	it('rejects box out of 1..9 or negative count', () => {
		expect(
			dashboardResponseSchema.safeParse({ ...base, distribusiBox: [{ box: 10, jumlah: 1 }] }).success
		).toBe(false);
		expect(
			dashboardResponseSchema.safeParse({ ...base, distribusiBox: [{ box: 0, jumlah: 1 }] }).success
		).toBe(false);
		expect(
			dashboardResponseSchema.safeParse({ ...base, distribusiBox: [{ box: 3, jumlah: -1 }] }).success
		).toBe(false);
	});
});
