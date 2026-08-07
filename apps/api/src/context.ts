import type { RolePengguna } from '@hcdp/domain';

export type AppEnv = {
	Variables: {
		role: RolePengguna;
		userId: string;
	};
};
