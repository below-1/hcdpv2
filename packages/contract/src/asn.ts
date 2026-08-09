import { z } from 'zod';
import { KATEGORI_NILAI_SKP_ORDER } from '@hcdp/domain';
import { asnSummarySchema, pageMetaSchema } from './api';
import { hasilSesiSchema } from './penilaian';

export const asnSchema = z.object({
	id: z.string(),
	nip: z.string(),
	nama: z.string(),
	pangkat: z.string().nullable(),
	golonganRuang: z.string().nullable(),
	jabatanId: z.string().nullable(),
	jenisJabatan: z.string().nullable(),
	pendidikanTerakhir: z.string().nullable(),
	bidangKeilmuan: z.string().nullable(),
	unitOrganisasi: z.string().nullable(),
	diklatTeknis: z.array(z.string()),
	diklatManajerial: z.array(z.string()),
	diklatFungsional: z.array(z.string()),
	pengalamanJabatan: z.string().nullable(),
	kategoriNilaiSKP: z.enum(KATEGORI_NILAI_SKP_ORDER).nullable(),
	predikatKinerja: z.string().nullable(),
	createdAt: z.string(),
	updatedAt: z.string()
});
export type AsnDTO = z.infer<typeof asnSchema>;

export const asnListQuerySchema = z.object({
	q: z.string().optional(),
	jabatanId: z.string().optional(),
	page: z.coerce.number().int().positive().optional().default(1),
	pageSize: z.coerce.number().int().positive().optional().default(20)
});
export type AsnListQuery = z.infer<typeof asnListQuerySchema>;

export const asnListResponseSchema = z.object({
	items: z.array(asnSchema),
	meta: pageMetaSchema
});
export type AsnListResponse = z.infer<typeof asnListResponseSchema>;

export const asnJabatanHistorySchema = z.object({
	id: z.string(),
	asnId: z.string(),
	jabatanId: z.string(),
	tglBerlaku: z.string(),
	importBatchId: z.string().nullable()
});
export type AsnJabatanHistoryDTO = z.infer<typeof asnJabatanHistorySchema>;

export const asnDetailResponseSchema = z.object({
	asn: asnSchema,
	riwayat: z.array(asnJabatanHistorySchema),
	hasil: z.array(z.lazy(() => hasilSesiSchema))
});
export type AsnDetailResponse = z.infer<typeof asnDetailResponseSchema>;

export const asnUpdateSchema = z.object({
	nama: z.string().min(1).optional(),
	pangkat: z.string().nullable().optional(),
	golonganRuang: z.string().nullable().optional(),
	jabatanId: z.string().nullable().optional(),
	jenisJabatan: z.string().nullable().optional(),
	pendidikanTerakhir: z.string().nullable().optional(),
	bidangKeilmuan: z.string().nullable().optional(),
	unitOrganisasi: z.string().nullable().optional(),
	diklatTeknis: z.array(z.string()).optional(),
	diklatManajerial: z.array(z.string()).optional(),
	diklatFungsional: z.array(z.string()).optional(),
	pengalamanJabatan: z.string().nullable().optional(),
	kategoriNilaiSKP: z.enum(KATEGORI_NILAI_SKP_ORDER).nullable().optional(),
	predikatKinerja: z.string().nullable().optional()
});
export type AsnUpdateDTO = z.infer<typeof asnUpdateSchema>;

export { asnSummarySchema };
