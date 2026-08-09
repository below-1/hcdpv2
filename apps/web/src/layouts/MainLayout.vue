<template>
	<q-layout view="hHh LpR lff">
		<q-header elevated class="text-foreground">
			<q-toolbar>
				<q-btn dense flat round icon="menu" aria-label="Menu" @click="drawer = !drawer" />
				<q-toolbar-title class="text-weight-medium">
					<div class="row items-center no-wrap" style="width: max-content;">
						<router-link to="/dashboard" class="no-decoration flex items-center" style="width: max-content;">
							<BrandLogo :size="26" />
						</router-link>
						<span class="q-ml-sm text-caption q-hide-below-sm">— {{ route.meta.title ?? '' }}</span>
					</div>
				</q-toolbar-title>

				<q-btn v-if="health !== null" dense flat disable class="q-mr-sm q-hide-below-sm">
					<q-icon name="circle" :color="health === 'ok' ? 'positive' : 'negative'" size="10px" class="q-mr-xs" />
					<span class="text-caption">API {{ health }}</span>
				</q-btn>
				<q-btn v-else dense flat disable class="q-mr-sm q-hide-below-sm">
					<q-spinner size="12px" color="grey" />
				</q-btn>

				<!-- Theme Switcher: Dark/Light -->
				<q-btn dense flat round :icon="themeStore.dark ? 'dark_mode' : 'light_mode'" @click="themeStore.setDark(!themeStore.dark)">
					<q-tooltip>Mode Gelap / Terang</q-tooltip>
				</q-btn>

				<!-- Logout -->
				<q-btn dense flat round icon="logout" class="q-ml-xs" @click="logout">
					<q-tooltip>Keluar</q-tooltip>
				</q-btn>

				<!-- Dev Account Switcher -->
				<q-btn-dropdown id="dev-account-switcher" dense flat class="q-px-sm" :loading="switcherLoading">
					<template #label>
						<div class="row items-center no-wrap q-gutter-x-xs">
							<q-badge :color="roleBadgeColor(role)" size="sm" class="text-caption">
								{{ roleLabel(role) }}
							</q-badge>
							<span v-if="!switcherLoading" class="text-weight-bold text-caption text-truncate" style="max-width: 140px;">
								{{ currentAccountLabel }}
							</span>
						</div>
					</template>

					<div class="q-pa-sm" style="width: 320px; max-width: 90vw;">
						<!-- Sticky Search Bar -->
						<q-input
							v-model="switcherSearch"
							dense
							outlined
							placeholder="Cari akun (nama, NIP, role)..."
							class="q-mb-xs"
							clearable
						>
							<template #prepend>
								<q-icon name="search" size="18px" />
							</template>
						</q-input>

						<!-- Role Filter Tabs -->
						<q-tabs
							v-model="activeTab"
							dense
							no-caps
							class="text-muted text-caption q-mb-xs"
							active-color="primary"
							indicator-color="primary"
						>
							<q-tab name="all" label="Semua" />
							<q-tab name="admin" label="Admin" />
							<q-tab name="penilai" label="Penilai" />
							<q-tab name="asn" label="ASN" />
						</q-tabs>

						<q-separator class="q-mb-xs" />

						<!-- Accounts List -->
						<q-list style="max-height: 280px; overflow-y: auto;" separator dense>
							<template v-if="switcherLoading">
								<q-item v-for="i in 5" :key="i">
									<q-item-section avatar>
										<q-skeleton type="circle" size="20px" />
									</q-item-section>
									<q-item-section>
										<q-skeleton type="text" width="70%" />
									</q-item-section>
								</q-item>
							</template>
							<template v-else>
								<q-item
									v-for="acc in filteredAccounts"
									:key="acc.id"
									clickable
									v-close-popup
									@click="selectAccount(acc)"
									:active="acc.id === activeUserId || (!activeUserId && acc.role === role)"
									active-class="bg-card-muted text-primary"
								>
									<q-item-section avatar style="min-width: 36px;">
										<q-icon :name="roleIcon(acc.role)" size="20px" :color="roleBadgeColor(acc.role)" />
									</q-item-section>
									<q-item-section>
										<q-item-label class="text-weight-medium text-caption">{{ acc.nama }}</q-item-label>
										<q-item-label caption class="text-subtle" style="font-size: 11px;">
											<span v-if="acc.nip">NIP: {{ acc.nip }} &bull; </span>
											<span>{{ acc.jabatanNama || roleLabel(acc.role) }}</span>
										</q-item-label>
									</q-item-section>
									<q-item-section side v-if="acc.id === activeUserId || (!activeUserId && acc.role === role)">
										<q-icon name="check" color="primary" size="18px" />
									</q-item-section>
								</q-item>
								<q-item v-if="filteredAccounts.length === 0">
									<q-item-section class="text-center text-subtle text-caption q-pa-sm">
										Akun tidak ditemukan
									</q-item-section>
								</q-item>
							</template>
						</q-list>
					</div>
				</q-btn-dropdown>
			</q-toolbar>
		</q-header>

		<q-drawer v-model="drawer" show-if-above bordered class="bg-card text-foreground">
			<q-list padding class="text-muted">
					<q-item v-for="item in navItems" :key="item.path" clickable v-ripple :to="item.path" exact-active-class="bg-primary text-dark">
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
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import type { SwitcherAccount } from '@hcdp/contract'
import { useRoleStore } from '@/stores/role'
import { useThemeStore } from '@/stores/theme'
import { appRoutes } from '@/router/routes'
import { api } from '@/api/client'
import { roleLabel, roleBadgeColor, roleIcon } from '@/lib/role'
import BrandLogo from '@/components/brand/BrandLogo.vue'

const drawer = ref(false)
const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const roleStore = useRoleStore()
const themeStore = useThemeStore()
const role = computed(() => roleStore.role)
const activeUserId = computed(() => roleStore.userId)
const health = ref<string | null>(null)

const switcherLoading = ref(false)
const switcherSearch = ref('')
const activeTab = ref<'all' | 'admin' | 'penilai' | 'asn'>('all')
const accounts = ref<SwitcherAccount[]>([])

router.beforeEach(() => {
	$q.loadingBar?.start()
})
router.afterEach(() => {
	$q.loadingBar?.stop()
})

async function loadSwitcherAccounts() {
	switcherLoading.value = true
	try {
		const res = await api.pengguna.switcher(role.value)
		accounts.value = res.items
	} catch {
		// fallback
	} finally {
		switcherLoading.value = false
	}
}

const currentAccountLabel = computed(() => {
	if (roleStore.userName) return roleStore.userName
	if (activeUserId.value) {
		const match = accounts.value.find((a) => a.id === activeUserId.value)
		if (match) return match.nama
	}
	return roleLabel(role.value)
})

function selectAccount(acc: SwitcherAccount) {
	roleStore.setUser(acc.role, acc.id, acc.nama)
}

function logout() {
	roleStore.logout()
	router.push('/')
}

const filteredAccounts = computed(() => {
	let list = accounts.value
	if (activeTab.value !== 'all') {
		list = list.filter((a) => a.role === activeTab.value)
	}
	const q = switcherSearch.value.trim().toLowerCase()
	if (q) {
		list = list.filter(
			(a) =>
				a.nama.toLowerCase().includes(q) ||
				(a.nip && a.nip.toLowerCase().includes(q)) ||
				(a.jabatanNama && a.jabatanNama.toLowerCase().includes(q)) ||
				a.role.toLowerCase().includes(q)
		)
	}
	return list
})

const navItems = computed(() =>
	appRoutes
		.filter((r) => {
			const roles = r.meta?.roles ?? ['admin', 'penilai', 'asn']
			return r.meta?.sidebar === true && roles.includes(role.value)
		})
		.map((r) => ({
			path: r.path as string,
			label: r.meta?.title ?? '',
			icon: iconFor(r.path as string)
		}))
)

function iconFor(path: string): string {
	if (path === '/dashboard') return 'dashboard'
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
	themeStore.init()
	try {
		const res = await api.health(role.value)
		health.value = res.status
	} catch {
		health.value = 'down'
	}
	await loadSwitcherAccounts()
})
</script>

<style lang="scss">
.no-decoration {
	text-decoration: none;
}
</style>
