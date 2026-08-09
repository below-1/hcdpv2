import { z } from 'zod';
import { STATUS_SESI } from '@hcdp/domain';

export const sesiProgressSchema = z.object({
	id: z.string(),
	nama: z.string(),
	periode: z.string().nullable(),
	status: z.enum(STATUS_SESI),
	progres: z.object({
		total: z.number().int().nonnegative(),
		disubmit: z.number().int().nonnegative()
	})
});
export type SesiProgressDTO = z.infer<typeof sesiProgressSchema>;

export const distribusiBoxItemSchema = z.object({
	box: z.number().int().min(1).max(9),
	jumlah: z.number().int().nonnegative()
});
export type DistribusiBoxItem = z.infer<typeof distribusiBoxItemSchema>;

export const dashboardResponseSchema = z.object({
	jumlahAsn: z.number().int().nonnegative(),
	sesiAktif: z.number().int().nonnegative(),
	penugasanDisubmit: z.number().int().nonnegative(),
	menungguFinalisasi: z.number().int().nonnegative(),
	sesiTerbaru: z.array(sesiProgressSchema),
	distribusiBox: z.array(distribusiBoxItemSchema)
});
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
