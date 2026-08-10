import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { config } from './config';
import type { AppEnv } from './context';
import { devRole } from './auth/dev-role';
import { notFoundHandler, onError } from './routes/error';
import { healthRoutes } from './routes/health';
import { asnRoutes } from './routes/asn';
import { jabatanRoutes } from './routes/jabatan';
import { kelompokJabatanRoutes } from './routes/kelompok-jabatan';
import { standarRoutes } from './routes/standar';
import { kompetensiRoutes } from './routes/kompetensi';
import { sesiRoutes } from './routes/sesi';
import { penugasanRoutes } from './routes/penugasan';
import { penilaianRoutes } from './routes/penilaian';
import { penggunaRoutes } from './routes/pengguna';
import { dashboardRoutes } from './routes/dashboard';
import { createDb } from './db/client';
import { createTestDb } from './db/test-db';
import { seedDatabase } from './db/seed';
import { createDrizzleRepositories } from './infra/drizzle/repos';
import type { Repositories } from './boundary/ports';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from './db/schema';

export interface CreateAppOptions {
	repos?: Repositories;
	db?: LibSQLDatabase<typeof schema>;
	seed?: boolean;
}

export async function createApp(options: CreateAppOptions = {}): Promise<Hono<AppEnv>> {
	let repos = options.repos;
	if (!repos) {
		const db = options.db ?? createTestDb();
		await migrate(db, { migrationsFolder: './drizzle' });
		if (options.seed !== false) {
			await seedDatabase(db);
		}
		repos = createDrizzleRepositories(db);
	}

	const app = new Hono<AppEnv>();

	app.use(
		cors({
			origin: (origin) => (origin === config.corsOrigin ? origin : null),
			allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
			allowHeaders: ['Content-Type', 'X-Dev-Role', 'X-Dev-User-Id'],
			maxAge: 600
		})
	);
	app.use(devRole);

	app.route('/api/health', healthRoutes);
	app.route('/api/dashboard', dashboardRoutes(repos));
	app.route('/api/asn', asnRoutes(repos));

	app.route('/api/jabatan', jabatanRoutes(repos));
	app.route('/api/kelompok-jabatan', kelompokJabatanRoutes(repos));
	app.route('/api/standar', standarRoutes(repos));
	app.route('/api/kompetensi', kompetensiRoutes(repos));
	app.route('/api/sesi', sesiRoutes(repos));
	app.route('/api/penugasan', penugasanRoutes(repos));
	app.route('/api/penugasan', penilaianRoutes(repos));
	app.route('/api/pengguna', penggunaRoutes(repos));

	app.notFound(notFoundHandler);
	app.onError(onError);

	return app;
}

async function main() {
	const db = createDb(config.databaseUrl);
	await migrate(db, { migrationsFolder: './drizzle' });
	const app = await createApp({ db, seed: false });
	Bun.serve({ port: config.port, fetch: app.fetch });
	console.log(`API listening on http://localhost:${config.port}`);
}

if (import.meta.main) {
	await main();
}
