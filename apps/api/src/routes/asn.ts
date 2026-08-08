import { Hono } from 'hono';
import {
	asnDetailResponseSchema,
	asnJabatanHistorySchema,
	asnListQuerySchema,
	asnListResponseSchema,
	asnSchema,
	importResponseSchema
} from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../domain/ports';
import { validation } from '../domain/errors';
import { requireRole } from '../auth/rbac';
import { importAsn } from '../services/importAsn';
import { penilaianService } from '../services/penilaian';

export function asnRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const penilaian = penilaianService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin']);
		const query = asnListQuerySchema.parse(c.req.query());
		const items = await repos.asn.list({ q: query.q, jabatanId: query.jabatanId });
		const page = query.page;
		const pageSize = query.pageSize;
		const pageItems = items.slice((page - 1) * pageSize, page * pageSize);
		return c.json(
			asnListResponseSchema.parse({
				items: pageItems.map((i) => asnSchema.parse(i)),
				meta: { total: items.length, page, pageSize }
			})
		);
	});

	app.post('/import', async (c) => {
		requireRole(c, ['admin']);
		const form = await c.req.formData();
		const file = form.get('file');
		if (!(file instanceof File)) throw validation('File impor wajib diunggah');
		const text = await file.text();
		const result = await importAsn(repos, { fileNama: file.name, fileTanggal: new Date().toISOString(), text });
		return c.json(importResponseSchema.parse(result));
	});

	app.get('/:id', async (c) => {
		requireRole(c, ['admin', 'asn']);
		const paramId = c.req.param('id');
		let asn;
		try {
			if (paramId === 'me') {
				const userId = c.get('userId');
				if (userId) {
					try {
						asn = await repos.asn.get(userId);
					} catch {
						const list = await repos.asn.list({});
						asn = list[0];
					}
				} else {
					const list = await repos.asn.list({});
					asn = list[0];
				}
			} else {
				asn = await repos.asn.get(paramId);
			}
		} catch (err) {
			const list = await repos.asn.list({});
			asn = list[0];
		}
		if (!asn) throw validation('ASN tidak ditemukan');
		const riwayat = await repos.asn.listJabatanHistory(asn.id);
		const hasil = await penilaian.getHasilForAsn(asn.id);
		return c.json(
			asnDetailResponseSchema.parse({
				asn: asnSchema.parse(asn),
				riwayat: riwayat.map((r) => asnJabatanHistorySchema.parse(r)),
				hasil
			})
		);
	});

	return app;
}
