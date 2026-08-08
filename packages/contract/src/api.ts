import { z } from 'zod';
import { ROLE_PENGGUNA } from '@hcdp/domain';

export { z };

export const ERROR_CODES = ['VALIDATION', 'NOT_FOUND', 'CONFLICT', 'BLOCKED', 'FORBIDDEN', 'INTERNAL'] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const apiErrorSchema = z.object({
	error: z.object({
		code: z.enum(ERROR_CODES),
		message: z.string(),
		details: z.unknown().optional()
	})
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export const pageMetaSchema = z.object({
	total: z.number().int().nonnegative(),
	page: z.number().int().positive(),
	pageSize: z.number().int().positive()
});
export type PageMeta = z.infer<typeof pageMetaSchema>;

export const healthResponseSchema = z.object({
	status: z.literal('ok')
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const asnSummarySchema = z.object({
	id: z.string(),
	nip: z.string(),
	nama: z.string(),
	jabatanId: z.string().nullable(),
	jabatanNama: z.string().nullable()
});
export type AsnSummary = z.infer<typeof asnSummarySchema>;

export const switcherAccountSchema = z.object({
	id: z.string(),
	nama: z.string(),
	role: z.enum(ROLE_PENGGUNA),
	nip: z.string().nullable().optional(),
	jabatanNama: z.string().nullable().optional(),
	unitOrganisasi: z.string().nullable().optional()
});
export type SwitcherAccount = z.infer<typeof switcherAccountSchema>;

export const switcherAccountListResponseSchema = z.object({
	items: z.array(switcherAccountSchema)
});
export type SwitcherAccountListResponse = z.infer<typeof switcherAccountListResponseSchema>;

