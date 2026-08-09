<template>
	<q-page class="login-page">
		<div class="login-page__glow" />
		<div class="login-card bg-card">
			<div class="text-center q-mb-lg">
				<BrandLogo :size="56" stacked subtitle="Penilaian Kompetensi ASN" class="q-mb-md" />
				<h1 class="text-h5 q-mb-xs">Masuk</h1>
				<p class="login-card__hint">Pilih akun demo untuk melanjutkan</p>
			</div>

			<div v-if="loading" class="q-gutter-y-sm">
				<q-skeleton v-for="i in 4" :key="i" type="rect" height="52px" />
			</div>

			<div v-else class="q-gutter-y-sm">
				<button
					v-for="acc in curated"
					:key="acc.id"
					type="button"
					class="login-account"
					@click="login(acc)"
				>
					<span class="login-account__icon">
						<q-icon :name="roleIcon(acc.role)" :color="roleBadgeColor(acc.role)" size="20px" />
					</span>
					<span class="login-account__meta">
						<span class="login-account__nama">{{ acc.nama }}</span>
						<span class="login-account__role">{{ roleLabel(acc.role) }}</span>
					</span>
					<span class="login-account__desc">{{ roleDescription(acc.role) }}</span>
					<q-icon name="chevron_right" size="18px" class="login-account__chevron" />
				</button>

				<q-expansion-item
					class="login-all"
					icon="manage_search"
					label="Lihat semua akun demo"
					caption="Termasuk seluruh data ASN"
					header-class="text-caption text-muted"
					lazy
				>
					<q-card-section class="q-pt-none">
						<q-input v-model="search" dense outlined placeholder="Cari nama, NIP, jabatan..." clearable class="q-mb-sm">
							<template #prepend>
								<q-icon name="search" size="18px" />
							</template>
						</q-input>
						<div class="login-all__list">
							<q-item
								v-for="acc in filteredAll"
								:key="acc.id"
								clickable
								v-ripple
								@click="login(acc)"
							>
								<q-item-section avatar>
									<q-icon :name="roleIcon(acc.role)" :color="roleBadgeColor(acc.role)" size="20px" />
								</q-item-section>
								<q-item-section>
									<q-item-label class="text-caption">{{ acc.nama }}</q-item-label>
									<q-item-label caption class="text-subtle" style="font-size: 11px;">
										<span v-if="acc.nip">NIP: {{ acc.nip }} &bull; </span>
										<span>{{ acc.jabatanNama || roleLabel(acc.role) }}</span>
									</q-item-label>
								</q-item-section>
							</q-item>
							<q-item v-if="filteredAll.length === 0">
								<q-item-section class="text-center text-subtle text-caption q-pa-sm">Tidak ditemukan</q-item-section>
							</q-item>
						</div>
					</q-card-section>
				</q-expansion-item>
			</div>

			<p class="login-card__note">Mode pengembangan — autentikasi sejati menyusul.</p>
		</div>
	</q-page>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { SwitcherAccount } from '@hcdp/contract'
import { api } from '@/api/client'
import { useRoleStore } from '@/stores/role'
import { roleLabel, roleBadgeColor, roleIcon, ROLE_DESCRIPTION } from '@/lib/role'
import BrandLogo from '@/components/brand/BrandLogo.vue'

const route = useRoute()
const router = useRouter()
const roleStore = useRoleStore()

const loading = ref(true)
const accounts = ref<SwitcherAccount[]>([])
const search = ref('')

const curated = computed(() =>
	accounts.value
		.filter((a) => a.id.startsWith('u-'))
		.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.nama.localeCompare(b.nama))
)

const filteredAll = computed(() => {
	const q = search.value.trim().toLowerCase()
	if (!q) return accounts.value
	return accounts.value.filter(
		(a) =>
			a.nama.toLowerCase().includes(q) ||
			(a.nip && a.nip.toLowerCase().includes(q)) ||
			(a.jabatanNama && a.jabatanNama.toLowerCase().includes(q)) ||
			a.role.toLowerCase().includes(q)
	)
})

function roleDescription(r: SwitcherAccount['role']): string {
	return ROLE_DESCRIPTION[r]
}

function login(acc: SwitcherAccount) {
	roleStore.setUser(acc.role, acc.id, acc.nama)
	const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
	router.push(redirect)
}

onMounted(async () => {
	try {
		const res = await api.pengguna.switcher()
		accounts.value = res.items
	} finally {
		loading.value = false
	}
})

const ROLE_ORDER: Record<SwitcherAccount['role'], number> = { admin: 0, penilai: 1, asn: 2 }
</script>

<style lang="scss">
.login-page {
	position: relative;
	min-height: calc(100vh - 108px);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 48px 24px;
	overflow: hidden;

	&__glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse 55% 45% at 50% 0%, color-mix(in oklch, var(--q-primary) 16%, transparent), transparent 65%);
		pointer-events: none;
	}
}

.login-card {
	position: relative;
	width: 100%;
	max-width: 460px;
	border: 1px solid var(--hcdp-separator);
	border-radius: $card-radius;
	box-shadow: var(--hcdp-card-shadow);
	padding: 36px 32px 24px;

	&__hint {
		margin: 0;
		color: var(--hcdp-muted-foreground);
		font-size: 13.5px;
	}

	&__note {
		margin: 20px 0 0;
		text-align: center;
		font-size: 11.5px;
		color: var(--hcdp-subtle-foreground);
	}
}

.login-account {
	display: grid;
	grid-template-columns: 40px 1fr 20px;
	grid-template-areas:
		'icon meta chevron'
		'icon desc chevron';
	column-gap: 12px;
	row-gap: 1px;
	width: 100%;
	align-items: center;
	text-align: left;
	padding: 12px 14px;
	border: 1px solid var(--hcdp-separator);
	border-radius: 10px;
	background: var(--hcdp-card-muted);
	cursor: pointer;
	transition: border-color 0.15s ease, transform 0.15s ease;

	&:hover {
		border-color: var(--q-primary);
		transform: translateY(-1px);
	}

	&__icon {
		grid-area: icon;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 10px;
		background: color-mix(in oklch, var(--q-primary) 12%, transparent);
	}

	&__meta {
		grid-area: meta;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	&__nama {
		font-weight: 700;
		font-size: 14px;
	}

	&__role {
		font-size: 11px;
		font-weight: 600;
		padding: 1px 8px;
		border-radius: $pill-radius;
		background: color-mix(in oklch, var(--q-primary) 16%, transparent);
		color: var(--q-primary);
	}

	&__desc {
		grid-area: desc;
		font-size: 11.5px;
		color: var(--hcdp-subtle-foreground);
	}

	&__chevron {
		grid-area: chevron;
		color: var(--hcdp-subtle-foreground);
	}
}

.login-all {
	border: 1px solid var(--hcdp-separator);
	border-radius: 10px;
	margin-top: 4px;

	&__list {
		max-height: 300px;
		overflow-y: auto;
		border: 1px solid var(--hcdp-separator);
		border-radius: 8px;
	}
}
</style>
