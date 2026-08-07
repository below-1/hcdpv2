import { Hono } from 'hono';
import { assessmentContextSchema, penugasanSchema, savePenilaianSchema, submitResponseSchema } from '@hcdp/contract';
import type { AppEnv } from '../context';
import type { Repositories } from '../domain/ports';
import { requireRole } from '../auth/rbac';
import { penilaianService } from '../services/penilaian';
import { penugasanService } from '../services/penugasan';

export function penilaianRoutes(repos: Repositories) {
	const app = new Hono<AppEnv>();
	const penilaian = penilaianService(repos);
	const penugasan = penugasanService(repos);

	app.get('/:id/penilaian', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const context = await penilaian.buildContext(c.req.param('id'));
		return c.json(assessmentContextSchema.parse(context));
	});

	app.put('/:id/penilaian', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const body = savePenilaianSchema.parse(await c.req.json());
		const context = await penilaian.saveDraft(c.req.param('id'), body);
		return c.json(assessmentContextSchema.parse(context));
	});

	app.post('/:id/submit', async (c) => {
		requireRole(c, ['admin', 'penilai']);
		const updated = await penilaian.submit(c.req.param('id'));
		return c.json(submitResponseSchema.parse({ penugasanId: updated.id, status: 'disubmit' }));
	});

	app.post('/:id/buka-kembali', async (c) => {
		requireRole(c, ['admin']);
		const updated = await penugasan.reopen(c.req.param('id'));
		return c.json(penugasanSchema.parse(updated));
	});

	return app;
}
