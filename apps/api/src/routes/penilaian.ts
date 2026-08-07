import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const penilaianRoutes = new Hono<AppEnv>();
