import { z } from 'zod';
import { STATUS_IMPORT_BATCH } from '@hcdp/domain';
import { jabatanSchema } from './jabatan';

export const importRowErrorSchema = z.object({
	baris: z.number().int().positive(),
	nip: z.string().optional(),
	error: z.string()
});
export type ImportRowError = z.infer<typeof importRowErrorSchema>;

export const importBatchSchema = z.object({
	id: z.string(),
	fileNama: z.string(),
	fileTanggal: z.string(),
	jumlahBaris: z.number().int().nonnegative(),
	jumlahAsnBaru: z.number().int().nonnegative(),
	jumlahAsnDiupdate: z.number().int().nonnegative(),
	jumlahGagal: z.number().int().nonnegative(),
	status: z.enum(STATUS_IMPORT_BATCH)
});
export type ImportBatchDTO = z.infer<typeof importBatchSchema>;

export const importResponseSchema = z.object({
	batch: importBatchSchema,
	errors: z.array(importRowErrorSchema),
	autoCreatedJabatan: z.array(jabatanSchema)
});
export type ImportResponse = z.infer<typeof importResponseSchema>;

export const importPreviewSchema = z.object({
	jumlahBaris: z.number().int().nonnegative(),
	jumlahAsnBaru: z.number().int().nonnegative(),
	jumlahAsnDiupdate: z.number().int().nonnegative(),
	jumlahGagal: z.number().int().nonnegative(),
	status: z.enum(STATUS_IMPORT_BATCH),
	errors: z.array(importRowErrorSchema),
	autoCreatedJabatan: z.array(jabatanSchema)
});
export type ImportPreview = z.infer<typeof importPreviewSchema>;
