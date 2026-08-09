import { z } from 'zod';
import { STATUS_SESI } from '@hcdp/domain';
import { penugasanListItemSchema } from './penugasan';
import { bobotDimensiSchema } from './agregasi';

export const sesiSchema = z.object({
	id: z.string(),
	nama: z.string(),
	periode: z.string().nullable(),
	status: z.enum(STATUS_SESI),
	createdAt: z.string(),
	finalizedAt: z.string().nullable(),
	bobotDimensi: bobotDimensiSchema.optional()
});
export type SesiDTO = z.infer<typeof sesiSchema>;

export const sesiListResponseSchema = z.object({
	items: z.array(sesiSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type SesiListResponse = z.infer<typeof sesiListResponseSchema>;

export const sesiCreateSchema = z.object({
	nama: z.string().min(1),
	periode: z.string().nullable().optional(),
	bobotDimensi: bobotDimensiSchema.optional()
});
export type SesiCreate = z.infer<typeof sesiCreateSchema>;

export const sesiUpdateSchema = z.object({
	nama: z.string().min(1).optional(),
	periode: z.string().nullable().optional(),
	status: z.enum(STATUS_SESI).optional()
});
export type SesiUpdate = z.infer<typeof sesiUpdateSchema>;

export const sesiDetailResponseSchema = z.object({
	sesi: sesiSchema,
	penugasan: z.array(penugasanListItemSchema)
});
export type SesiDetailResponse = z.infer<typeof sesiDetailResponseSchema>;
