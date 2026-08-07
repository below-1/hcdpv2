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

export const penggunaListQuerySchema = z.object({
	role: roleSchema.optional()
});
export type PenggunaListQuery = z.infer<typeof penggunaListQuerySchema>;

export const penggunaListResponseSchema = z.object({
	items: z.array(penggunaSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type PenggunaListResponse = z.infer<typeof penggunaListResponseSchema>;

