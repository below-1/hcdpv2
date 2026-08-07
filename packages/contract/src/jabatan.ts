import { z } from 'zod';

export const jabatanSchema = z.object({
	id: z.string(),
	kode: z.string(),
	nama: z.string(),
	kelompokJabatanId: z.string().nullable(),
	autoCreated: z.boolean()
});
export type JabatanDTO = z.infer<typeof jabatanSchema>;

export const jabatanListResponseSchema = z.object({
	items: z.array(jabatanSchema),
	meta: z.object({ total: z.number().int().nonnegative() })
});
export type JabatanListResponse = z.infer<typeof jabatanListResponseSchema>;

export const jabatanAutoResponseSchema = z.object({
	items: z.array(jabatanSchema)
});
export type JabatanAutoResponse = z.infer<typeof jabatanAutoResponseSchema>;

export const jabatanCreateSchema = z.object({
	kode: z.string().min(1),
	nama: z.string().min(1),
	kelompokJabatanId: z.string().nullable().optional()
});
export type JabatanCreate = z.infer<typeof jabatanCreateSchema>;

export const jabatanUpdateSchema = z.object({
	nama: z.string().min(1).optional(),
	kelompokJabatanId: z.string().nullable().optional()
});
export type JabatanUpdate = z.infer<typeof jabatanUpdateSchema>;
