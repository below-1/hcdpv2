import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const penggunaRoutes = new Hono<AppEnv>();
