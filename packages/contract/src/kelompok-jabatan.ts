import { z } from 'zod';
import { KATEGORI_DEFAULT } from '@hcdp/domain';

export const kelompokKompetensiDefaultSchema = z.object({
	kompetensiId: z.string(),
	kategori: z.enum(KATEGORI_DEFAULT),
	nilaiStandard: z.number()
});
export type KelompokKompetensiDefault = z.infer<typeof kelompokKompetensiDefaultSchema>;

export const kelompokJabatanSchema = z.object({
	id: z.string(),
	nama: z.string(),
	defaultKompetensi: z.array(kelompokKompetensiDefaultSchema),
	jumlahJabatan: z.number().int().nonnegative()
});
export type KelompokJabatanDTO = z.infer<typeof kelompokJabatanSchema>;

export const kelompokJabatanListResponseSchema = z.object({
	items: z.array(kelompokJabatanSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type KelompokJabatanListResponse = z.infer<typeof kelompokJabatanListResponseSchema>;

export const kelompokJabatanCreateSchema = z.object({
	nama: z.string().min(1)
});
export type KelompokJabatanCreate = z.infer<typeof kelompokJabatanCreateSchema>;

export const kelompokJabatanUpdateSchema = z.object({
	nama: z.string().min(1)
});
export type KelompokJabatanUpdate = z.infer<typeof kelompokJabatanUpdateSchema>;

export const setDefaultKompetensiSchema = z.object({
	kompetensi: z.array(kelompokKompetensiDefaultSchema).min(1)
});
export type SetDefaultKompetensi = z.infer<typeof setDefaultKompetensiSchema>;
