<template>
	<q-layout view="hHh lpR fff">
		<q-header elevated class="public-header">
			<q-toolbar class="public-toolbar">
				<router-link to="/" class="no-decoration">
					<BrandLogo :size="30" />
				</router-link>

				<q-space />

				<nav class="row items-center no-wrap q-gutter-x-lg">
					<router-link to="/" class="public-nav-link" exact-active-class="public-nav-link--active">Beranda</router-link>
					<router-link to="/tentang" class="public-nav-link" active-class="public-nav-link--active">Tentang</router-link>
				</nav>

				<q-btn dense flat round :icon="themeStore.dark ? 'dark_mode' : 'light_mode'" @click="themeStore.setDark(!themeStore.dark)" class="q-ml-lg">
					<q-tooltip>Mode Gelap / Terang</q-tooltip>
				</q-btn>

				<q-btn to="/login" unelevated color="primary" label="Masuk" class="q-ml-sm" />
			</q-toolbar>
		</q-header>

		<q-page-container>
			<router-view />
		</q-page-container>

		<footer class="public-footer">
			<div class="public-footer__inner">
				<BrandLogo :size="24" subtitle="Penilaian Kompetensi ASN" />
				<div class="public-footer__links">
					<router-link to="/" class="public-nav-link">Beranda</router-link>
					<router-link to="/tentang" class="public-nav-link">Tentang</router-link>
					<router-link to="/login" class="public-nav-link">Masuk</router-link>
				</div>
				<p class="public-footer__note">Menilai kompetensi. Menuntun pengembangan.</p>
			</div>
		</footer>
	</q-layout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import BrandLogo from '@/components/brand/BrandLogo.vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()

onMounted(() => {
	themeStore.init()
})
</script>

<style lang="scss">
.public-header {
	background-color: var(--hcdp-card);
	border-bottom: 2px solid var(--q-primary);
}

.public-toolbar {
	max-width: 1120px;
	width: 100%;
	margin: 0 auto;
}

.public-nav-link {
	font-size: 13.5px;
	font-weight: 600;
	color: var(--hcdp-muted-foreground);
	text-decoration: none;
	transition: color 0.15s ease;

	&:hover {
		color: var(--hcdp-foreground);
	}

	&--active {
		color: var(--hcdp-foreground);
	}
}

.public-footer {
	border-top: 1px solid var(--hcdp-separator);
	background-color: var(--hcdp-card);
}

.public-footer__inner {
	max-width: 1120px;
	margin: 0 auto;
	padding: 28px 24px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.public-footer__links {
	display: flex;
	gap: 20px;
}

.public-footer__note {
	margin: 0;
	font-size: 13px;
	color: var(--hcdp-subtle-foreground);
}
</style>
