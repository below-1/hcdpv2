import { z } from 'zod';
import { JENIS_DIKLAT, ITEM_SYARAT, KATEGORI_DEFAULT, LEVEL_BIDANG_ORDER, MODE_KONTEN, TINGKAT_KEPENTINGAN } from '@hcdp/domain';
import { kompetensiSchema } from './kompetensi';

export const standarDiklatSchema = z.object({
	id: z.string(),
	standarId: z.string(),
	jenis: z.enum(JENIS_DIKLAT),
	modeKonten: z.enum(MODE_KONTEN),
	daftar: z.array(z.string()),
	deskripsi: z.string().nullable(),
	kepentingan: z.enum(TINGKAT_KEPENTINGAN)
});
export type StandarDiklatDTO = z.infer<typeof standarDiklatSchema>;

export const standarSyaratSchema = z.object({
	id: z.string(),
	standarId: z.string(),
	item: z.enum(ITEM_SYARAT),
	nilai: z.string(),
	kepentingan: z.enum(TINGKAT_KEPENTINGAN)
});
export type StandarSyaratDTO = z.infer<typeof standarSyaratSchema>;

export const standarKompetensiSchema = z.object({
	id: z.string(),
	standarId: z.string(),
	kompetensiId: z.string(),
	levelWajib: z.enum(LEVEL_BIDANG_ORDER)
});
export type StandarKompetensiDTO = z.infer<typeof standarKompetensiSchema>;

export const standarKompetensiOverrideSchema = z.object({
	id: z.string(),
	standarId: z.string(),
	kompetensiId: z.string(),
	kategori: z.enum(KATEGORI_DEFAULT),
	nilaiStandard: z.number()
});
export type StandarKompetensiOverrideDTO = z.infer<typeof standarKompetensiOverrideSchema>;

export const standarSchema = z.object({
	id: z.string(),
	jabatanId: z.string(),
	versi: z.number().int().positive(),
	aktif: z.boolean(),
	ikhtisar: z.string().nullable(),
	urusanPemerintah: z.string().nullable(),
	createdAt: z.string(),
	bidangs: z.array(standarKompetensiSchema),
	diklats: z.array(standarDiklatSchema),
	syarats: z.array(standarSyaratSchema),
	overrides: z.array(standarKompetensiOverrideSchema)
});
export type StandarDTO = z.infer<typeof standarSchema>;

export const standarListResponseSchema = z.object({
	items: z.array(standarSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type StandarListResponse = z.infer<typeof standarListResponseSchema>;

export const standarCreateSchema = z.object({
	jabatanId: z.string(),
	copyFromActive: z.boolean().default(true)
});
export type StandarCreate = z.infer<typeof standarCreateSchema>;

export const standarDiklatInputSchema = z.object({
	jenis: z.enum(JENIS_DIKLAT),
	modeKonten: z.enum(MODE_KONTEN),
	daftar: z.array(z.string()).optional(),
	deskripsi: z.string().nullable().optional(),
	kepentingan: z.enum(TINGKAT_KEPENTINGAN)
});
export type StandarDiklatInput = z.infer<typeof standarDiklatInputSchema>;

export const standarSyaratInputSchema = z.object({
	item: z.enum(ITEM_SYARAT),
	nilai: z.string(),
	kepentingan: z.enum(TINGKAT_KEPENTINGAN)
});
export type StandarSyaratInput = z.infer<typeof standarSyaratInputSchema>;

export const standarKompetensiInputSchema = z.object({
	kompetensiId: z.string(),
	levelWajib: z.enum(LEVEL_BIDANG_ORDER)
});
export type StandarKompetensiInput = z.infer<typeof standarKompetensiInputSchema>;

export const standarOverrideInputSchema = z.object({
	kompetensiId: z.string(),
	kategori: z.enum(KATEGORI_DEFAULT),
	nilaiStandard: z.number()
});
export type StandarOverrideInput = z.infer<typeof standarOverrideInputSchema>;

export const standarUpdateSchema = z.object({
	ikhtisar: z.string().nullable().optional(),
	urusanPemerintah: z.string().nullable().optional(),
	bidangs: z.array(standarKompetensiInputSchema).optional(),
	diklats: z.array(standarDiklatInputSchema).optional(),
	syarats: z.array(standarSyaratInputSchema).optional(),
	overrides: z.array(standarOverrideInputSchema).optional()
});
export type StandarUpdate = z.infer<typeof standarUpdateSchema>;

export { kompetensiSchema };
