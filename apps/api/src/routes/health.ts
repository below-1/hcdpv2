import { Hono } from 'hono';
import { healthResponseSchema } from '@hcdp/contract';

export const healthRoutes = new Hono();

healthRoutes.get('/', (c) => {
	return c.json(healthResponseSchema.parse({ status: 'ok' }));
});
