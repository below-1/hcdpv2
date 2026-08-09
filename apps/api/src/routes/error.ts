import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { z, apiErrorSchema } from '@hcdp/contract';
import type { ErrorCode } from '@hcdp/contract';
import { AppError } from '../boundary/errors';

const STATUS_FOR_CODE: Record<ErrorCode, ContentfulStatusCode> = {
	VALIDATION: 400,
	NOT_FOUND: 404,
	CONFLICT: 409,
	BLOCKED: 409,
	FORBIDDEN: 403,
	INTERNAL: 500
};

export function onError(err: unknown, c: Context): Response {
	if (err instanceof AppError) {
		const payload = apiErrorSchema.parse({
			error: {
				code: err.code,
				message: err.message,
				...(err.details !== undefined ? { details: err.details } : {})
			}
		});
		return c.json(payload, STATUS_FOR_CODE[err.code]);
	}

	if (err instanceof z.ZodError) {
		const payload = apiErrorSchema.parse({
			error: {
				code: 'VALIDATION',
				message: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
			}
		});
		return c.json(payload, 400);
	}

	const message = err instanceof Error ? err.message : 'Internal server error';
	console.error(err);
	return c.json(apiErrorSchema.parse({ error: { code: 'INTERNAL', message } }), 500);
}

export function notFoundHandler(c: Context): Response {
	return c.json(
		apiErrorSchema.parse({
			error: { code: 'NOT_FOUND', message: `Route ${c.req.method} ${c.req.path} tidak ditemukan` }
		}),
		404
	);
}
