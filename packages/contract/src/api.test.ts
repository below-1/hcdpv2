import { describe, expect, test } from 'bun:test';
import { apiErrorSchema, healthResponseSchema, pageMetaSchema } from './api';

describe('api shared schemas', () => {
	test('health response parses valid payload', () => {
		expect(healthResponseSchema.safeParse({ status: 'ok' }).success).toBe(true);
	});

	test('health response rejects invalid payload', () => {
		expect(healthResponseSchema.safeParse({ status: 'nope' }).success).toBe(false);
	});

	test('error shape parses valid payload and rejects unknown code', () => {
		expect(apiErrorSchema.safeParse({ error: { code: 'NOT_FOUND', message: 'x' } }).success).toBe(true);
		expect(apiErrorSchema.safeParse({ error: { code: 'NOPE', message: 'x' } }).success).toBe(false);
		expect(apiErrorSchema.safeParse({ error: { code: 'BLOCKED', message: 'x', details: { jabatanId: '1' } } }).success).toBe(true);
	});

	test('page meta validates page/pageSize positivity', () => {
		expect(pageMetaSchema.safeParse({ total: 10, page: 1, pageSize: 20 }).success).toBe(true);
		expect(pageMetaSchema.safeParse({ total: -1, page: 1, pageSize: 20 }).success).toBe(false);
		expect(pageMetaSchema.safeParse({ total: 10, page: 0, pageSize: 20 }).success).toBe(false);
	});
});
