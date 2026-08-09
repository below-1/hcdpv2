import { Hono } from 'hono';
import { penugasanSchema, penugasanUpdateSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { penugasanService } from '../services/penugasan';

export function penugasanRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const service = penugasanService(repos);

	app.patch('/:id', async (c) => {
		requireRole(c, ['admin']);
		const body = penugasanUpdateSchema.parse(await c.req.json());
		const updated = await service.updatePenilai(c.req.param('id'), body.penilaiId);
		return c.json(penugasanSchema.parse(updated));
	});

	app.delete('/:id', async (c) => {
		requireRole(c, ['admin']);
		await service.delete(c.req.param('id'));
		return c.body(null, 204);
	});

	return app;
}
