import { defineRouter } from '#q-app'
import { createRouter, createWebHistory } from 'vue-router'
import { useRoleStore } from '@/stores/role'
import { appRoutes } from './routes'

export default defineRouter(() => {
	const router = createRouter({
		history: createWebHistory(),
		routes: [
			{
				path: '/',
				component: () => import('@/layouts/MainLayout.vue'),
				children: appRoutes
			}
		]
	})

	router.beforeEach((to) => {
		const role = useRoleStore().role
		const allowed = to.meta.roles ?? ['admin', 'penilai', 'asn']
		if (!allowed.includes(role)) {
			return { name: 'dashboard' }
		}
		return true
	})

	return router
})
