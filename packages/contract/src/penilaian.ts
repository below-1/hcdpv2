import { z } from 'zod';
import {
	JENIS_DIKLAT,
	ITEM_SYARAT,
	JALUR_KLASIKAL,
	JALUR_NON_KLASIKAL,
	JALUR_PENDIDIKAN,
	KATEGORI_KOMPETENSI,
	LABEL_BIDANG,
	LABEL_360,
	LABEL_MANAJERIAL,
	LEVEL_BIDANG_ORDER,
	POTENSI_ITEM_KEYS,
	SKALA_DIKLAT,
	SKALA_SYARAT_MANUAL,
	SKALA_SYARAT_PREDIKAT,
	SKALA_SYARAT_RANK,
	KATEGORI_POTENSI,
	STATUS_SESI
} from '@hcdp/domain';
import { asnSummarySchema } from './api';
import { asnSnapshotSchema } from './penugasan';
import { standarSchema } from './standar';

export const jalurPendidikanSchema = z.enum(JALUR_PENDIDIKAN).nullable();
export type JalurPendidikan = z.infer<typeof jalurPendidikanSchema>;

export const jalurKlasikalSchema = z.enum(JALUR_KLASIKAL);
export type JalurKlasikal = z.infer<typeof jalurKlasikalSchema>;

export const jalurNonKlasikalSchema = z.enum(JALUR_NON_KLASIKAL);
export type JalurNonKlasikal = z.infer<typeof jalurNonKlasikalSchema>;

export const jalurPengembanganSchema = z.object({
	pendidikan: jalurPendidikanSchema,
	klasikal: z.array(jalurKlasikalSchema),
	nonKlasikal: z.array(jalurNonKlasikalSchema)
});
export type JalurPengembanganDTO = z.infer<typeof jalurPengembanganSchema>;

export const hasilDimensiSchema = z.object({
	totalSkor: z.number().nullable(),
	keterangan: z.string().nullable(),
	rekomendasi: z.string().nullable(),
	jalurPengembangan: jalurPengembanganSchema
});
export type HasilDimensiDTO = z.infer<typeof hasilDimensiSchema>;

export const saveHasilDimensiSchema = z.object({
	keterangan: z.string().nullable().optional(),
	rekomendasi: z.string().nullable().optional(),
	jalurPengembangan: jalurPengembanganSchema.optional()
});
export type SaveHasilDimensi = z.infer<typeof saveHasilDimensiSchema>;

export const saveHasilDimensiMapSchema = z.object({
	bidang: saveHasilDimensiSchema.optional(),
	manajerial: saveHasilDimensiSchema.optional(),
	'360': saveHasilDimensiSchema.optional(),
	diklat: saveHasilDimensiSchema.optional(),
	syarat: saveHasilDimensiSchema.optional(),
	potensi: saveHasilDimensiSchema.optional()
});
export type SaveHasilDimensiMap = z.infer<typeof saveHasilDimensiMapSchema>;

export const skorKompetensiSchema = z.union([z.number(), z.enum(LEVEL_BIDANG_ORDER), z.null()]);
export type SkorKompetensi = z.infer<typeof skorKompetensiSchema>;

export const labelKompetensiSchema = z.union([z.enum(LABEL_BIDANG), z.enum(LABEL_MANAJERIAL), z.enum(LABEL_360), z.literal('something wrong'), z.null()]);
export type LabelKompetensi = z.infer<typeof labelKompetensiSchema>;

export const skalaDiklatSchema = z.enum(SKALA_DIKLAT);
export type SkalaDiklat = z.infer<typeof skalaDiklatSchema>;

export const skalaSyaratSchema = z.union([z.enum(SKALA_SYARAT_MANUAL), z.enum(SKALA_SYARAT_RANK), z.enum(SKALA_SYARAT_PREDIKAT), z.literal('something wrong')]);
export type SkalaSyarat = z.infer<typeof skalaSyaratSchema>;

export const penilaianKompetensiSchema = z.object({
	penugasanId: z.string(),
	kompetensiId: z.string(),
	kategori: z.enum(KATEGORI_KOMPETENSI),
	skor: skorKompetensiSchema,
	label: labelKompetensiSchema,
	nilaiKonversi: z.number().nullable(),
	alasan: z.string().nullable(),
	deskripsi: z.string().nullable().optional()
});
export type PenilaianKompetensiDTO = z.infer<typeof penilaianKompetensiSchema>;

export const penilaianDiklatSchema = z.object({
	penugasanId: z.string(),
	jenis: z.enum(JENIS_DIKLAT),
	skalaNilai: skalaDiklatSchema.nullable(),
	nilaiKonversi: z.number().nullable(),
	catatan: z.string().nullable(),
	deskripsi: z.string().nullable().optional()
});
export type PenilaianDiklatDTO = z.infer<typeof penilaianDiklatSchema>;

export const penilaianSyaratSchema = z.object({
	penugasanId: z.string(),
	item: z.enum(ITEM_SYARAT),
	skalaNilai: skalaSyaratSchema.nullable(),
	nilaiKonversi: z.number().nullable(),
	catatan: z.string().nullable(),
	deskripsi: z.string().nullable().optional()
});
export type PenilaianSyaratDTO = z.infer<typeof penilaianSyaratSchema>;

export const saveKompetensiSchema = z.object({
	kompetensiId: z.string(),
	kategori: z.enum(KATEGORI_KOMPETENSI),
	skor: skorKompetensiSchema,
	label: labelKompetensiSchema,
	alasan: z.string().nullable().optional()
});
export type SaveKompetensi = z.infer<typeof saveKompetensiSchema>;

export const saveDiklatSchema = z.object({
	jenis: z.enum(JENIS_DIKLAT),
	skalaNilai: skalaDiklatSchema.nullable(),
	catatan: z.string().nullable().optional()
});
export type SaveDiklat = z.infer<typeof saveDiklatSchema>;

export const saveSyaratSchema = z.object({
	item: z.enum(ITEM_SYARAT),
	skalaNilai: skalaSyaratSchema.nullable(),
	catatan: z.string().nullable().optional()
});
export type SaveSyarat = z.infer<typeof saveSyaratSchema>;

export const savePenilaianSchema = z.object({
	kompetensi: z.array(saveKompetensiSchema),
	diklat: z.array(saveDiklatSchema),
	syarat: z.array(saveSyaratSchema),
	hasilDimensi: saveHasilDimensiMapSchema.optional()
});
export type SavePenilaian = z.infer<typeof savePenilaianSchema>;

import { agregasiResponseSchema } from './agregasi';

export const assessmentContextSchema = z.object({
	penugasanId: z.string(),
	inputLocked: z.boolean(),
	asn: asnSummarySchema,
	asnSnapshot: asnSnapshotSchema,
	snapshot: standarSchema,
	nilai: z.object({
		kompetensi: z.array(penilaianKompetensiSchema),
		diklat: z.array(penilaianDiklatSchema),
		syarat: z.array(penilaianSyaratSchema)
	}),
	hasilDimensi: z.object({
		bidang: hasilDimensiSchema.optional(),
		manajerial: hasilDimensiSchema.optional(),
		'360': hasilDimensiSchema.optional(),
		diklat: hasilDimensiSchema.optional(),
		syarat: hasilDimensiSchema.optional(),
		potensi: hasilDimensiSchema.optional()
	}).optional(),
	agregasi: agregasiResponseSchema.optional()
});
export type AssessmentContext = z.infer<typeof assessmentContextSchema>;

export const potensiItemKeySchema = z.enum(POTENSI_ITEM_KEYS);
export type PotensiItemKeyDTO = z.infer<typeof potensiItemKeySchema>;

export const penilaianPotensiItemsSchema = z.object({
	KB: z.number().int().min(0).max(100),
	KK: z.number().int().min(0).max(100),
	MM: z.number().int().min(0).max(100),
	PK: z.number().int().min(0).max(100),
	POL: z.number().int().min(0).max(100),
	TEG: z.number().int().min(0).max(100),
	PD: z.number().int().min(0).max(100),
	KD: z.number().int().min(0).max(100),
	TAAT: z.number().int().min(0).max(100),
	SE: z.number().int().min(0).max(100),
	DTS: z.number().int().min(0).max(100),
	MB: z.number().int().min(0).max(100),
	ID: z.number().int().min(0).max(100)
});

export const penilaianPotensiSchema = z.object({
	penugasanId: z.string(),
	items: penilaianPotensiItemsSchema,
	skor: z.number()
});
export type PenilaianPotensiDTO = z.infer<typeof penilaianPotensiSchema>;

export const penilaianPotensiResponseSchema = penilaianPotensiSchema.extend({
	items: penilaianPotensiItemsSchema.nullable(),
	skor: z.number().nullable()
});
export type PenilaianPotensiResponse = z.infer<typeof penilaianPotensiResponseSchema>;

export const savePotensiSchema = z.object({
	items: penilaianPotensiItemsSchema
});
export type SavePotensi = z.infer<typeof savePotensiSchema>;

export const submitResponseSchema = z.object({
	penugasanId: z.string(),
	status: z.literal('disubmit')
});
export type SubmitResponse = z.infer<typeof submitResponseSchema>;

export const skorDimensiSchema = z.object({
	bidang: z.number().nullable(),
	manajerial: z.number().nullable(),
	'360': z.number().nullable(),
	diklat: z.number().nullable(),
	syarat: z.number().nullable(),
	potensi: z.number().nullable(),
	final: z.number().nullable().optional()
});
export type SkorDimensi = z.infer<typeof skorDimensiSchema>;

export const hasilSesiSchema = z.object({
	sesiId: z.string(),
	sesiNama: z.string(),
	status: z.enum(STATUS_SESI),
	kategoriPotensi: z.enum(KATEGORI_POTENSI).nullable(),
	box: z.number().int().min(1).max(9).nullable(),
	skor: skorDimensiSchema
});
export type HasilSesi = z.infer<typeof hasilSesiSchema>;
