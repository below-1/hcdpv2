import { defineRouter } from '#q-app'
import { createRouter, createWebHistory } from 'vue-router'
import { useRoleStore } from '@/stores/role'
import { appRoutes, publicRoutes } from './routes'

export default defineRouter(() => {
	const router = createRouter({
		history: createWebHistory(),
		routes: [
			...publicRoutes,
			{
				path: '/',
				component: () => import('@/layouts/MainLayout.vue'),
				children: appRoutes
			}
		]
	})

	router.beforeEach((to) => {
		const roleStore = useRoleStore()

		if (to.meta.public) {
			if (roleStore.authenticated && (to.name === 'login' || to.name === 'landing')) {
				return { name: 'dashboard' }
			}
			return true
		}

		if (!roleStore.authenticated) {
			return { name: 'login', query: { redirect: to.fullPath } }
		}

		const allowed = to.meta.roles ?? ['admin', 'penilai', 'asn']
		if (!allowed.includes(roleStore.role)) {
			return { name: 'dashboard' }
		}
		return true
	})

	return router
})
