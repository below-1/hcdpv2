import { Hono } from 'hono';
import { penugasanCreateSchema, sesiCreateSchema, sesiDetailResponseSchema, sesiListResponseSchema, sesiRekapResponseSchema, sesiSchema, sesiUpdateSchema, updateSesiBobotSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { requireRole } from '../auth/rbac';
import { sesiService } from '../services/sesi';
import { penugasanService } from '../services/penugasan';
import { rekapService } from '../services/rekap';
import { potensiBatchService } from '../services/potensiBatch';

export function sesiRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const sesi = sesiService(repos);
	const penugasan = penugasanService(repos);

	app.get('/', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const items = await sesi.list();
		return c.json(
			sesiListResponseSchema.parse({
				items: items.map((i) => sesiSchema.parse(i)),
				meta: { total: items.length }
			})
		);
	});

	app.post('/', async (c) => {
		requireRole(c, ['admin']);
		const body = sesiCreateSchema.parse(await c.req.json());
		const created = await sesi.create({ nama: body.nama, periode: body.periode ?? null });
		return c.json(sesiSchema.parse(created), 201);
	});

	app.get('/:id', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const item = await sesi.get(c.req.param('id'));
		const role = c.get('role');
		const items = role === 'penilai'
			? await penugasan.listItemsByPenilaiInSesi(item.id, c.get('userId'))
			: await penugasan.listItems(item.id);
		return c.json(sesiDetailResponseSchema.parse({ sesi: sesiSchema.parse(item), penugasan: items }));
	});

	app.patch('/:id', async (c) => {
		requireRole(c, ['admin']);
		const body = sesiUpdateSchema.parse(await c.req.json());
		if (body.status !== undefined) {
			const updated = await sesi.setStatus(c.req.param('id'), body.status);
			return c.json(sesiSchema.parse(updated));
		}
		const updated = await sesi.get(c.req.param('id'));
		return c.json(sesiSchema.parse(updated));
	});

	app.patch('/:id/bobot', async (c) => {
		requireRole(c, ['admin']);
		const body = updateSesiBobotSchema.parse(await c.req.json());
		const updated = await sesi.updateBobot(c.req.param('id'), body.bobotDimensi);
		return c.json(sesiSchema.parse(updated));
	});

	app.post('/:id/finalisasi', async (c) => {
		requireRole(c, ['admin']);
		const updated = await sesi.finalize(c.req.param('id'));
		return c.json(sesiSchema.parse(updated));
	});

	app.get('/:id/rekap', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const data = await rekapService(repos).getSesiRekap(c.req.param('id'));
		return c.json(sesiRekapResponseSchema.parse(data));
	});

	app.get('/:id/penugasan', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const role = c.get('role');
		const userId = c.get('userId');
		const items = role === 'penilai' && userId
			? await penugasan.listItemsByPenilaiInSesi(c.req.param('id'), userId)
			: await penugasan.listItems(c.req.param('id'));
		return c.json({ items, meta: { total: items.length } });
	});

	app.post('/:id/penugasan', async (c) => {
		requireRole(c, ['admin']);
		const body = penugasanCreateSchema.parse(await c.req.json());
		const created = await penugasan.create({ sesiId: c.req.param('id'), asnId: body.asnId, penilaiId: body.penilaiId });
		return c.json(await penugasan.item(created.id), 201);
	});

	app.post('/:id/potensi/import', async (c) => {
		requireRole(c, ['admin']);
		const text = await c.req.text();
		const result = await potensiBatchService(repos).importBatchCsv(c.req.param('id'), text);
		return c.json(result);
	});

	app.get('/:id/potensi/export', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const csvText = await potensiBatchService(repos).exportBatchCsv(c.req.param('id'));
		c.header('Content-Type', 'text/csv');
		c.header('Content-Disposition', `attachment; filename="potensi-sesi-${c.req.param('id')}.csv"`);
		return c.text(csvText);
	});

	return app;
}
