import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const kompetensiRoutes = new Hono<AppEnv>();
