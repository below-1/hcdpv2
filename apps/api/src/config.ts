export const config = {
	port: Number(process.env.PORT ?? 3000),
	corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
	databaseUrl: process.env.DATABASE_URL ?? 'file:local.db'
};
