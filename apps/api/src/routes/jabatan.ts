import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const jabatanRoutes = new Hono<AppEnv>();
