import { Hono } from 'hono';
import {
	kelompokJabatanCreateSchema,
	kelompokJabatanListResponseSchema,
	kelompokJabatanSchema,
	kelompokJabatanUpdateSchema,
	setDefaultKompetensiSchema
} from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { kelompokService } from '../services/kelompok';

export function kelompokJabatanRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const service = kelompokService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const items = await service.list();
		return c.json(
			kelompokJabatanListResponseSchema.parse({
				items: items.map((i) => kelompokJabatanSchema.parse(i)),
				meta: { total: items.length }
			})
		);
	});

	app.post('/', async (c) => {
		requireRole(c, ['admin']);
		const body = kelompokJabatanCreateSchema.parse(await c.req.json());
		const created = await service.create(body);
		return c.json(kelompokJabatanSchema.parse(await service.get(created.id)), 201);
	});

	app.get('/:id', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const item = await service.get(c.req.param('id'));
		return c.json(kelompokJabatanSchema.parse(item));
	});

	app.patch('/:id', async (c) => {
		requireRole(c, ['admin']);
		const body = kelompokJabatanUpdateSchema.parse(await c.req.json());
		await service.update(c.req.param('id'), body);
		return c.json(kelompokJabatanSchema.parse(await service.get(c.req.param('id'))));
	});

	app.delete('/:id', async (c) => {
		requireRole(c, ['admin']);
		await service.delete(c.req.param('id'));
		return c.body(null, 204);
	});

	app.put('/:id/kompetensi-default', async (c) => {
		requireRole(c, ['admin']);
		const id = c.req.param('id');
		const body = setDefaultKompetensiSchema.parse(await c.req.json());
		const kompetensi = body.kompetensi.map((k) => ({ ...k, id: crypto.randomUUID(), kelompokJabatanId: id }));
		await service.setDefaultKompetensi(id, kompetensi);
		return c.json(kelompokJabatanSchema.parse(await service.get(id)));
	});

	return app;
}
