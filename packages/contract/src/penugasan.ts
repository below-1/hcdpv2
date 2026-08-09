import { z } from 'zod';
import { KATEGORI_NILAI_SKP_ORDER, STATUS_PENUGASAN } from '@hcdp/domain';
import { asnSummarySchema } from './api';
import { penilaiSummarySchema } from './pengguna';

export const asnSnapshotSchema = z.object({
	pangkat: z.string().nullable(),
	golonganRuang: z.string().nullable(),
	pendidikanTerakhir: z.string().nullable(),
	bidangKeilmuan: z.string().nullable(),
	pengalamanJabatan: z.string().nullable(),
	kategoriNilaiSKP: z.enum(KATEGORI_NILAI_SKP_ORDER).nullable(),
	predikatKinerja: z.string().nullable(),
	diklatTeknis: z.array(z.string()),
	diklatManajerial: z.array(z.string()),
	diklatFungsional: z.array(z.string())
});
export type AsnSnapshotDTO = z.infer<typeof asnSnapshotSchema>;

export const penugasanSchema = z.object({
	id: z.string(),
	sesiId: z.string(),
	asnId: z.string(),
	penilaiId: z.string(),
	standarSnapshotId: z.string(),
	asnSnapshot: asnSnapshotSchema,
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
	syarat: z.boolean(),
	potensi: z.boolean()
});
export type ProgresDimensi = z.infer<typeof progresDimensiSchema>;

export const penugasanListItemSchema = z.object({
	id: z.string(),
	sesiId: z.string(),
	standarSnapshotId: z.string(),
	asnSnapshot: asnSnapshotSchema,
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
