import { z } from 'zod';
import { ROLE_PENGGUNA } from '@hcdp/domain';

export const roleSchema = z.enum(ROLE_PENGGUNA);
export type Role = z.infer<typeof roleSchema>;

export const penggunaSchema = z.object({
	id: z.string(),
	nama: z.string(),
	role: roleSchema
});
export type PenggunaDTO = z.infer<typeof penggunaSchema>;

export const penggunaMeResponseSchema = z.object({
	id: z.string(),
	nama: z.string(),
	role: roleSchema
});
export type PenggunaMeResponse = z.infer<typeof penggunaMeResponseSchema>;

export const penilaiSummarySchema = z.object({
	id: z.string(),
	nama: z.string(),
	role: roleSchema
});
export type PenilaiSummary = z.infer<typeof penilaiSummarySchema>;
