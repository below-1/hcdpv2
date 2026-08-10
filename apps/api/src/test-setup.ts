import { migrate } from 'drizzle-orm/libsql/migrator';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { createTestDb } from './db/test-db';
import { seedDatabase } from './db/seed';
import type { SeedResult } from './db/seed';
import { createDrizzleRepositories } from './infra/drizzle/repos';
import type { Repositories } from './boundary/ports';
import * as schema from './db/schema';

export interface TestSetup {
	db: LibSQLDatabase<typeof schema>;
	repos: Repositories;
	seed: SeedResult;
}

export async function freshSetup(): Promise<TestSetup> {
	const db = createTestDb();
	await migrate(db, { migrationsFolder: './drizzle' });
	const seed = await seedDatabase(db);
	return { db, repos: createDrizzleRepositories(db), seed };
}
