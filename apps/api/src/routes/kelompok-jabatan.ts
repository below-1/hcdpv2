import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const kelompokJabatanRoutes = new Hono<AppEnv>();
