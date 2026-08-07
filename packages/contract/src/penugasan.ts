import { z } from 'zod';
import { STATUS_PENUGASAN } from '@hcdp/domain';
import { asnSummarySchema } from './api';
import { penilaiSummarySchema } from './pengguna';

export const penugasanSchema = z.object({
	id: z.string(),
	sesiId: z.string(),
	asnId: z.string(),
	penilaiId: z.string(),
	standarSnapshotId: z.string(),
	status: z.enum(STATUS_PENUGASAN),
	inputLocked: z.boolean()
});
export type PenugasanDTO = z.infer<typeof penugasanSchema>;

export const penugasanCreateSchema = z.object({
	asnId: z.string(),
	penilaiId: z.string()
});
export type PenugasanCreate = z.infer<typeof penugasanCreateSchema>;

export const penugasanUpdateSchema = z.object({
	penilaiId: z.string().min(1)
});
export type PenugasanUpdate = z.infer<typeof penugasanUpdateSchema>;

export const progresDimensiSchema = z.object({
	bidang: z.boolean(),
	manajerial: z.boolean(),
	'360': z.boolean(),
	diklat: z.boolean(),
	syarat: z.boolean()
});
export type ProgresDimensi = z.infer<typeof progresDimensiSchema>;

export const penugasanListItemSchema = z.object({
	id: z.string(),
	sesiId: z.string(),
	standarSnapshotId: z.string(),
	status: z.enum(STATUS_PENUGASAN),
	inputLocked: z.boolean(),
	asn: asnSummarySchema,
	penilai: penilaiSummarySchema,
	progres: progresDimensiSchema
});
export type PenugasanListItem = z.infer<typeof penugasanListItemSchema>;

export const penugasanListResponseSchema = z.object({
	items: z.array(penugasanListItemSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type PenugasanListResponse = z.infer<typeof penugasanListResponseSchema>;
