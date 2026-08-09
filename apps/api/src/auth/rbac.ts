import type { Context } from 'hono';
import type { RolePengguna } from '@hcdp/domain';
import { forbidden } from '../boundary/errors';

export function requireRole(c: Context, roles: readonly RolePengguna[]): void {
	const role = c.get('role');
	if (!roles.includes(role)) throw forbidden('Akses ditolak untuk peran ini');
}
