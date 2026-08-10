import { migrate } from 'drizzle-orm/libsql/migrator';
import { config } from '../config';
import { createDb } from './client';
import { seedDatabase } from './seed';
import * as s from './schema';

const db = createDb(config.databaseUrl);
await migrate(db, { migrationsFolder: './drizzle' });

const tables = [
	s.penilaianPotensi,
	s.penilaianSyarat,
	s.penilaianDiklat,
	s.penilaianKompetensi,
	s.penugasan,
	s.asnJabatanHistory,
	s.asn,
	s.sesi,
	s.importBatch,
	s.standarKompetensiOverride,
	s.standarSyarat,
	s.standarDiklat,
	s.standarKompetensi,
	s.standar,
	s.jabatan,
	s.kelompokKompetensi,
	s.kelompokJabatan,
	s.kompetensi,
	s.pengguna
];
for (const table of tables) {
	await db.delete(table);
}

const result = await seedDatabase(db);
console.log(`Seeded: ${result.kompetensi.length} kompetensi, ${result.asn.length} ASN, ${result.penugasan.length} penugasan`);
process.exit(0);
