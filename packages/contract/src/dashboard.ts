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

export const dashboardResponseSchema = z.object({
	jumlahAsn: z.number().int().nonnegative(),
	sesiAktif: z.number().int().nonnegative(),
	penugasanDisubmit: z.number().int().nonnegative(),
	menungguFinalisasi: z.number().int().nonnegative(),
	sesiTerbaru: z.array(sesiProgressSchema)
});
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
