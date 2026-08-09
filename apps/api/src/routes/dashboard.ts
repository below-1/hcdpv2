import { Hono } from 'hono';
import { dashboardResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { dashboardService } from '../services/dashboard';

export function dashboardRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const service = dashboardService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const stats = await service.getStats();
		return c.json(dashboardResponseSchema.parse(stats));
	});

	return app;
}
