import { Hono } from 'hono';
import { standarCreateSchema, standarListResponseSchema, standarSchema, standarUpdateSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { standarService } from '../services/standar';

export function standarRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const service = standarService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const jabatanId = c.req.query('jabatanId');
		const items = await service.list(jabatanId);
		return c.json(
			standarListResponseSchema.parse({
				items: items.map((i) => standarSchema.parse(i)),
				meta: { total: items.length }
			})
		);
	});

	app.post('/', async (c) => {
		requireRole(c, ['admin']);
		const body = standarCreateSchema.parse(await c.req.json());
		const created = await service.create(body);
		return c.json(standarSchema.parse(created), 201);
	});

	app.get('/:id', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const item = await service.get(c.req.param('id'));
		return c.json(standarSchema.parse(item));
	});

	app.patch('/:id', async (c) => {
		requireRole(c, ['admin']);
		const body = standarUpdateSchema.parse(await c.req.json());
		const updated = await service.update(c.req.param('id'), body);
		return c.json(standarSchema.parse(updated));
	});

	app.post('/:id/aktivasi', async (c) => {
		requireRole(c, ['admin']);
		const updated = await service.activate(c.req.param('id'));
		return c.json(standarSchema.parse(updated));
	});

	return app;
}
