import { z } from 'zod';
import { KATEGORI_POTENSI, STATUS_PENUGASAN } from '@hcdp/domain';

export const rekapAsnSchema = z.object({
	id: z.string(),
	nip: z.string(),
	nama: z.string(),
	jabatanId: z.string().nullable(),
	jabatanNama: z.string().nullable()
});
export type RekapAsn = z.infer<typeof rekapAsnSchema>;

const nilaiMapSchema = z.record(z.string(), z.number().nullable());

export const rekapRowSchema = z.object({
	penugasanId: z.string(),
	status: z.enum(STATUS_PENUGASAN),
	asn: rekapAsnSchema,
	nilai: z.object({
		bidang: nilaiMapSchema,
		manajerial: nilaiMapSchema,
		'360': nilaiMapSchema,
		diklat: nilaiMapSchema,
		syarat: nilaiMapSchema,
		potensi: nilaiMapSchema
	}),
	totals: z.object({
		bidang: z.number(),
		manajerial: z.number(),
		'360': z.number(),
		diklat: z.number(),
		syarat: z.number(),
		potensi: z.number()
	}),
	skorAkhir: z.number().nullable(),
	kategoriPotensi: z.enum(KATEGORI_POTENSI).nullable(),
	box: z.number().int().min(1).max(9).nullable()
});
export type RekapRow = z.infer<typeof rekapRowSchema>;

export const rekapColumnsSchema = z.object({
	bidang: z.array(z.string()),
	manajerial: z.array(z.string()),
	'360': z.array(z.string())
});
export type RekapColumns = z.infer<typeof rekapColumnsSchema>;

export const sesiRekapResponseSchema = z.object({
	sesiId: z.string(),
	sesiNama: z.string(),
	columns: rekapColumnsSchema,
	rows: z.array(rekapRowSchema)
});
export type SesiRekapResponse = z.infer<typeof sesiRekapResponseSchema>;
