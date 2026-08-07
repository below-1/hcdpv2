import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const sesiRoutes = new Hono<AppEnv>();
