import { Hono } from 'hono';
import type { AppEnv } from '../context';

export const penugasanRoutes = new Hono<AppEnv>();
