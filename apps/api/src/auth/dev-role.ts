import type { MiddlewareHandler } from 'hono';
import { ROLE_PENGGUNA } from '@hcdp/domain';
import type { RolePengguna } from '@hcdp/domain';

export const devRole: MiddlewareHandler = (c, next) => {
	const header = c.req.header('X-Dev-Role');
	const role: RolePengguna = ROLE_PENGGUNA.includes(header as RolePengguna) ? (header as RolePengguna) : 'admin';
	c.set('role', role);
	c.set('userId', 'dev-user');
	return next();
};
