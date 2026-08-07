import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const asnRoutes = new Hono<AppEnv>();
