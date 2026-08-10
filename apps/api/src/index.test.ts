import { describe, expect, test } from 'bun:test';
import { createApp } from './index';

const app = await createApp();

describe('api skeleton', () => {
	test('GET /api/health returns 200 {status: ok}', async () => {
		const res = await app.request('/api/health');
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ status: 'ok' });
	});

	test('unknown route returns contract 404', async () => {
		const res = await app.request('/api/nope');
		expect(res.status).toBe(404);
		const body = (await res.json()) as { error: { code: string } };
		expect(body.error.code).toBe('NOT_FOUND');
	});

	test('CORS allows the configured origin', async () => {
		const res = await app.request('/api/health', { headers: { Origin: 'http://localhost:5173' } });
		expect(res.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5173');
	});

	test('CORS rejects a disallowed origin', async () => {
		const res = await app.request('/api/health', { headers: { Origin: 'https://evil.example' } });
		expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
	});

	test('preflight from allowed origin succeeds', async () => {
		const res = await app.request('/api/health', {
			method: 'OPTIONS',
			headers: {
				Origin: 'http://localhost:5173',
				'Access-Control-Request-Method': 'GET',
				'Access-Control-Request-Headers': 'Content-Type, X-Dev-Role'
			}
		});
		expect(res.status).toBe(204);
		expect(res.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5173');
	});

	test('preflight from disallowed origin has no CORS headers', async () => {
		const res = await app.request('/api/health', {
			method: 'OPTIONS',
			headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'GET' }
		});
		expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
	});
});
