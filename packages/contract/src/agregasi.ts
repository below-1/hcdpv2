import { z } from 'zod';
import { KATEGORI_POTENSI } from '@hcdp/domain';

export const bobotDimensiSchema = z
	.object({
		bidang: z.number().gt(0),
		manajerial: z.number().gt(0),
		'360': z.number().gt(0),
		diklat: z.number().gt(0),
		syarat: z.number().gt(0),
		potensi: z.number().gt(0)
	})
	.refine(
		(b) => {
			const sum = b.bidang + b.manajerial + b['360'] + b.diklat + b.syarat + b.potensi;
			return Math.abs(sum - 100) < 0.001;
		},
		{ message: 'Jumlah bobot dimensi harus 100%' }
	);
export type BobotDimensiDTO = z.infer<typeof bobotDimensiSchema>;

export const updateSesiBobotSchema = z.object({
	bobotDimensi: bobotDimensiSchema
});
export type UpdateSesiBobotInput = z.infer<typeof updateSesiBobotSchema>;

export const hasilDimensiAgregasiSchema = z.object({
	achievableMax: z.number(),
	totalNilai: z.number(),
	normalized: z.number(),
	weight: z.number(),
	weightedScore: z.number(),
	isComplete: z.boolean()
});
export type HasilDimensiAgregasiDTO = z.infer<typeof hasilDimensiAgregasiSchema>;

export const agregasiResponseSchema = z.object({
	final: z.number().nullable(),
	kategoriPotensi: z.enum(KATEGORI_POTENSI).nullable(),
	box: z.number().int().min(1).max(9).nullable(),
	bobot: bobotDimensiSchema,
	dimensi: z.object({
		bidang: hasilDimensiAgregasiSchema,
		manajerial: hasilDimensiAgregasiSchema,
		'360': hasilDimensiAgregasiSchema,
		diklat: hasilDimensiAgregasiSchema,
		syarat: hasilDimensiAgregasiSchema,
		potensi: hasilDimensiAgregasiSchema
	})
});
export type AgregasiResponseDTO = z.infer<typeof agregasiResponseSchema>;
