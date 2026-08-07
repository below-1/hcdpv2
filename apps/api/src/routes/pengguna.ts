import { Hono } from 'hono';
import { penggunaMeResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../domain/ports';

export function penggunaRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();

	app.get('/me', async (c) => {
		const role = c.get('role');
		const users = await repos.pengguna.listByRole(role);
		const me = users[0] ?? { id: 'dev-user', nama: 'Dev User', role };
		return c.json(penggunaMeResponseSchema.parse(me));
	});

	return app;
}
