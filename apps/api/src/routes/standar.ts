import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const standarRoutes = new Hono<AppEnv>();
