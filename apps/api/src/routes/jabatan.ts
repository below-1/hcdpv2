import { Hono } from 'hono';
import { jabatanAutoResponseSchema, jabatanCreateSchema, jabatanListResponseSchema, jabatanSchema, jabatanUpdateSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { jabatanService } from '../services/jabatan';

export function jabatanRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const service = jabatanService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const items = await service.list();
		return c.json(
			jabatanListResponseSchema.parse({
				items: items.map((i) => jabatanSchema.parse(i)),
				meta: { total: items.length }
			})
		);
	});

	app.get('/auto', async (c) => {
		requireRole(c, ['admin']);
		const items = await service.listAutoCreated();
		return c.json(jabatanAutoResponseSchema.parse({ items: items.map((i) => jabatanSchema.parse(i)) }));
	});

	app.post('/', async (c) => {
		requireRole(c, ['admin']);
		const body = jabatanCreateSchema.parse(await c.req.json());
		const created = await service.create(body);
		return c.json(jabatanSchema.parse(created), 201);
	});

	app.get('/:id', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const item = await service.get(c.req.param('id'));
		return c.json(jabatanSchema.parse(item));
	});

	app.patch('/:id', async (c) => {
		requireRole(c, ['admin']);
		const body = jabatanUpdateSchema.parse(await c.req.json());
		const updated = await service.update(c.req.param('id'), body);
		return c.json(jabatanSchema.parse(updated));
	});

	return app;
}
