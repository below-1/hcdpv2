<template>
	<q-layout view="hHh LpR lff">
		<q-header elevated class="text-white" style="background: var(--hcdp-card-muted)">
			<q-toolbar>
				<q-btn dense flat round icon="menu" aria-label="Menu" @click="drawer = !drawer" />
				<q-toolbar-title class="text-weight-medium">
					<router-link to="/" class="text-white no-decoration">
						hcdpv2
					</router-link>
					<span class="q-ml-sm text-caption">— {{ route.meta.title ?? '' }}</span>
				</q-toolbar-title>

				<q-btn v-if="health !== null" dense flat disable class="q-mr-sm">
					<q-icon name="circle" :color="health === 'ok' ? 'positive' : 'negative'" size="10px" class="q-mr-xs" />
					<span class="text-caption">API {{ health }}</span>
				</q-btn>
				<q-btn v-else dense flat disable class="q-mr-sm">
					<q-spinner size="12px" color="grey" />
				</q-btn>

				<q-btn-dropdown dense flat :label="roleLabel(role)">
					<q-list>
						<q-item v-for="r in ROLES" :key="r" clickable v-close-popup @click="roleStore.setRole(r)">
							<q-item-section>
								<q-item-label>{{ roleLabel(r) }}</q-item-label>
							</q-item-section>
							<q-item-section side v-if="r === role">
								<q-icon name="check" />
							</q-item-section>
						</q-item>
					</q-list>
				</q-btn-dropdown>
			</q-toolbar>
		</q-header>

		<q-drawer v-model="drawer" show-if-above bordered class="bg-grey-9 text-white">
			<q-list padding class="text-grey-3">
				<q-item v-for="item in navItems" :key="item.path" clickable v-ripple :to="item.path" exact-active-class="bg-primary text-white">
					<q-item-section avatar>
						<q-icon :name="item.icon" />
					</q-item-section>
					<q-item-section>
						<q-item-label>{{ item.label }}</q-item-label>
					</q-item-section>
				</q-item>
			</q-list>
		</q-drawer>

		<q-page-container>
			<router-view />
		</q-page-container>
	</q-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ROLE_PENGGUNA } from '@hcdp/domain'
import type { RolePengguna } from '@hcdp/domain'
import { useRoleStore } from '@/stores/role'
import { appRoutes } from '@/router/routes'
import { api } from '@/api/client'

const ROLES: RolePengguna[] = [...ROLE_PENGGUNA]

const drawer = ref(false)
const route = useRoute()
const roleStore = useRoleStore()
const role = computed(() => roleStore.role)
const health = ref<string | null>(null)

function roleLabel(r: RolePengguna): string {
	return { admin: 'Admin', penilai: 'Penilai', asn: 'ASN' }[r] ?? r
}

function resolveNavPath(path: string): string {
	if (path === '/standar/:id') return '/standar/s-1'
	if (path === '/sesi/:id') return '/sesi/se-1'
	if (path === '/sesi/:id/nilai') return '/sesi/se-1/nilai'
	if (path === '/asn/:id') return '/asn/a-1'
	if (path === '/jabatan/:id') return '/jabatan/j-1'
	return path
}

const navItems = computed(() =>
	appRoutes
		.filter((r) => {
			const roles = r.meta?.roles ?? ['admin', 'penilai', 'asn']
			return roles.includes(role.value) && r.name !== 'not-found' && r.name !== 'sesi-nilai-detail'
		})
		.map((r) => ({
			path: resolveNavPath(r.path as string),
			label: r.meta?.title ?? '',
			icon: iconFor(r.path as string)
		}))
)

function iconFor(path: string): string {
	if (path === '/') return 'dashboard'
	if (path.startsWith('/asn')) return 'badge'
	if (path.startsWith('/kelompok')) return 'groups'
	if (path.startsWith('/jabatan')) return 'work'
	if (path.startsWith('/standar')) return 'rule'
	if (path.startsWith('/sesi')) return 'fact_check'
	if (path === '/hasil') return 'assessment'
	if (path === '/profil') return 'person'
	return 'chevron_right'
}

onMounted(async () => {
	try {
		const res = await api.health(role.value)
		health.value = res.status
	} catch {
		health.value = 'down'
	}
})
</script>

<style lang="scss">
.no-decoration {
	text-decoration: none;
}
</style>
