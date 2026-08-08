import type { MiddlewareHandler } from 'hono';
import { ROLE_PENGGUNA } from '@hcdp/domain';
import type { RolePengguna } from '@hcdp/domain';

export const devRole: MiddlewareHandler = (c, next) => {
	const roleHeader = c.req.header('X-Dev-Role');
	const userIdHeader = c.req.header('X-Dev-User-Id');
	const role: RolePengguna = ROLE_PENGGUNA.includes(roleHeader as RolePengguna) ? (roleHeader as RolePengguna) : 'admin';
	const defaultUserId = role === 'penilai' ? 'u-1' : role === 'asn' ? 'a-1' : 'u-admin';
	c.set('role', role);
	c.set('userId', userIdHeader || defaultUserId);
	return next();
};
