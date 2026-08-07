import { z } from 'zod';
import { KATEGORI_KOMPETENSI } from '@hcdp/domain';

export const kompetensiSchema = z.object({
	id: z.string(),
	kategori: z.enum(KATEGORI_KOMPETENSI),
	kode: z.number().int().nonnegative(),
	nama: z.string()
});
export type KompetensiDTO = z.infer<typeof kompetensiSchema>;

export const kompetensiListResponseSchema = z.object({
	items: z.array(kompetensiSchema)
});
export type KompetensiListResponse = z.infer<typeof kompetensiListResponseSchema>;
