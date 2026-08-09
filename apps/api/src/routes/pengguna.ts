import { Hono } from 'hono';
import { penggunaListQuerySchema, penggunaListResponseSchema, penggunaMeResponseSchema, switcherAccountListResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';

export function penggunaRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();

	app.get('/switcher', async (c) => {
		const [penggunaList, asnList, jabatanList] = await Promise.all([
			repos.pengguna.list(),
			repos.asn.list(),
			repos.jabatan.list()
		]);
		const jabatanMap = new Map(jabatanList.map((j) => [j.id, j.nama]));

		const penggunaItems = penggunaList.map((u) => ({
			id: u.id,
			nama: u.nama,
			role: u.role,
			nip: null,
			jabatanNama: null,
			unitOrganisasi: null
		}));

		const asnItems = asnList.map((a) => ({
			id: a.id,
			nama: a.nama,
			role: 'asn' as const,
			nip: a.nip,
			jabatanNama: a.jabatanId ? jabatanMap.get(a.jabatanId) ?? null : null,
			unitOrganisasi: a.unitOrganisasi
		}));

		const items = [...penggunaItems, ...asnItems];
		return c.json(switcherAccountListResponseSchema.parse({ items }));
	});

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
		const userId = c.get('userId');
		if (role === 'asn' && userId) {
			try {
				const asn = await repos.asn.get(userId);
				return c.json(penggunaMeResponseSchema.parse({ id: asn.id, nama: asn.nama, role: 'asn' }));
			} catch {
				// fallback
			}
		}
		if (userId) {
			try {
				const u = await repos.pengguna.get(userId);
				return c.json(penggunaMeResponseSchema.parse({ id: u.id, nama: u.nama, role: u.role }));
			} catch {
				// fallback
			}
		}
		const users = await repos.pengguna.listByRole(role);
		const me = users[0] ?? { id: 'dev-user', nama: 'Dev User', role };
		return c.json(penggunaMeResponseSchema.parse(me));
	});

	return app;
}
