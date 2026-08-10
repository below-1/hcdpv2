import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { config } from '../config';
import * as schema from './schema';

export function createDb(url: string) {
	return drizzle(createClient({ url }), { schema });
}

export const db = createDb(config.databaseUrl);
