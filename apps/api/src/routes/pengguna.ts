import { Hono } from 'hono';
import { penggunaListQuerySchema, penggunaListResponseSchema, penggunaMeResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../domain/ports';
import { requireRole } from '../auth/rbac';

export function penggunaRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();

	app.get('/', async (c) => {
		requireRole(c, ['admin']);
		const query = penggunaListQuerySchema.parse(c.req.query());
		const items = query.role ? await repos.pengguna.listByRole(query.role) : await repos.pengguna.list();
		return c.json(
			penggunaListResponseSchema.parse({
				items,
				meta: { total: items.length }
			})
		);
	});

	app.get('/me', async (c) => {
		const role = c.get('role');
		const users = await repos.pengguna.listByRole(role);
		const me = users[0] ?? { id: 'dev-user', nama: 'Dev User', role };
		return c.json(penggunaMeResponseSchema.parse(me));
	});

	return app;
}
