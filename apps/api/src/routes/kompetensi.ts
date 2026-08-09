import { Hono } from 'hono';
import { z } from '@hcdp/contract';
import { kompetensiListResponseSchema, kompetensiSchema } from '@hcdp/contract';
import { KATEGORI_KOMPETENSI } from '@hcdp/domain';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';

export function kompetensiRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const kategori = z.enum(KATEGORI_KOMPETENSI).optional().parse(c.req.query('kategori'));
		const items = kategori ? await repos.kompetensi.listByKategori(kategori) : await repos.kompetensi.list();
		return c.json(
			kompetensiListResponseSchema.parse({
				items: items.map((i) => kompetensiSchema.parse(i))
			})
		);
	});

	return app;
}
