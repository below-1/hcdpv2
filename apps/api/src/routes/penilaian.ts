import { Hono, type Context } from 'hono';
import { agregasiResponseSchema, assessmentContextSchema, penilaianPotensiSchema, penugasanSchema, savePenilaianSchema, savePotensiSchema, submitResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../boundary/ports';
import { forbidden } from '../boundary/errors';
import { requireRole } from '../auth/rbac';
import { penilaianService } from '../services/penilaian';
import { penugasanService } from '../services/penugasan';
import { agregasiService } from '../services/agregasi';

export function penilaianRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const penilaian = penilaianService(repos);
	const penugasan = penugasanService(repos);

	async function checkPenilaiAccess(c: Context<AppEnv>, penugasanId: string) {
		const role = c.get('role');
		if (role === 'penilai') {
			const userId = c.get('userId');
			const p = await repos.penugasan.get(penugasanId);
			if (p.penilaiId !== userId) {
				throw forbidden('Anda tidak memiliki akses ke penugasan ini');
			}
		}
	}

	app.get('/:id/agregasi', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const result = await agregasiService(repos).getAgregasiForPenugasan(c.req.param('id'));
		return c.json(agregasiResponseSchema.parse(result));
	});

	app.get('/:id/penilaian', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const context = await penilaian.buildContext(c.req.param('id'));
		return c.json(assessmentContextSchema.parse(context));
	});

	app.put('/:id/penilaian', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const body = savePenilaianSchema.parse(await c.req.json());
		const context = await penilaian.saveDraft(c.req.param('id'), body);
		return c.json(assessmentContextSchema.parse(context));
	});

	app.post('/:id/submit', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const updated = await penilaian.submit(c.req.param('id'));
		return c.json(submitResponseSchema.parse({ penugasanId: updated.id, status: 'disubmit' }));
	});

	app.post('/:id/buka-kembali', async (c) => {
		requireRole(c, ['admin']);
		const updated = await penugasan.reopen(c.req.param('id'));
		return c.json(penugasanSchema.parse(updated));
	});

	app.get('/:id/potensi', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const record = await repos.penilaian.getPotensi(c.req.param('id'));
		if (!record) {
			return c.json({ penugasanId: c.req.param('id'), items: null, skor: null });
		}
		return c.json(penilaianPotensiSchema.parse(record));
	});

	app.put('/:id/potensi', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		await checkPenilaiAccess(c, c.req.param('id'));
		const body = savePotensiSchema.parse(await c.req.json());
		const stored = await repos.penilaian.upsertPotensi(c.req.param('id'), body.items);
		return c.json(penilaianPotensiSchema.parse(stored));
	});

	return app;
}
