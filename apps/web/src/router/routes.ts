import type { RolePengguna } from '@hcdp/domain'
import type { RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
	interface RouteMeta {
		title?: string
		roles?: RolePengguna[]
		sidebar?: boolean
		public?: boolean
	}
}

export const publicRoutes: RouteRecordRaw[] = [
	{
		path: '/',
		component: () => import('@/layouts/PublicLayout.vue'),
		children: [
			{ path: '', name: 'landing', component: () => import('@/pages/LandingPage.vue'), meta: { title: 'Beranda', public: true } },
			{ path: 'login', name: 'login', component: () => import('@/pages/LoginPage.vue'), meta: { title: 'Masuk', public: true } },
			{ path: 'tentang', name: 'tentang', component: () => import('@/pages/AboutPage.vue'), meta: { title: 'Tentang', public: true } }
		]
	}
]

export const appRoutes: RouteRecordRaw[] = [
	{ path: '/dashboard', name: 'dashboard', component: () => import('@/pages/DashboardPage.vue'), meta: { title: 'Dashboard', roles: ['admin', 'penilai'], sidebar: true } },
	{ path: '/asn', name: 'asn-list', component: () => import('@/pages/AsnListPage.vue'), meta: { title: 'Daftar ASN', roles: ['admin'], sidebar: true } },
	{ path: '/asn/import', name: 'asn-import', component: () => import('@/pages/ImportPage.vue'), meta: { title: 'Impor ASN', roles: ['admin'] } },
	{ path: '/asn/:id', name: 'asn-detail', component: () => import('@/pages/AsnDetailPage.vue'), meta: { title: 'Detail ASN', roles: ['admin', 'asn'] } },
	{ path: '/asn/:id/edit', name: 'asn-edit', component: () => import('@/pages/AsnEditPage.vue'), meta: { title: 'Edit ASN', roles: ['admin'] } },
	{ path: '/kelompok', name: 'kelompok-list', component: () => import('@/pages/KelompokJabatanPage.vue'), meta: { title: 'Kelompok Jabatan', roles: ['admin'], sidebar: true } },
	{ path: '/kelompok/:id/edit', name: 'kelompok-edit', component: () => import('@/pages/KelompokJabatanEditPage.vue'), meta: { title: 'Edit Kelompok Jabatan', roles: ['admin'] } },
	{ path: '/jabatan', name: 'jabatan-list', component: () => import('@/pages/JabatanListPage.vue'), meta: { title: 'Daftar Jabatan', roles: ['admin'], sidebar: true } },
	{ path: '/jabatan/:id', name: 'jabatan-detail', component: () => import('@/pages/JabatanDetailPage.vue'), meta: { title: 'Detail Jabatan', roles: ['admin'] } },
	{ path: '/jabatan/auto', name: 'jabatan-auto', component: () => import('@/pages/JabatanAutoPage.vue'), meta: { title: 'Review Jabatan Auto', roles: ['admin'] } },
	{ path: '/standar', name: 'standar-list', component: () => import('@/pages/StandarListPage.vue'), meta: { title: 'Daftar Standar', roles: ['admin', 'penilai'], sidebar: true } },
	{ path: '/standar/new', name: 'standar-new', component: () => import('@/pages/StandarFormPage.vue'), meta: { title: 'Buat Standar', roles: ['admin'] } },
	{ path: '/standar/:id/edit', name: 'standar-edit', component: () => import('@/pages/StandarFormPage.vue'), meta: { title: 'Edit Standar', roles: ['admin'] } },
	{ path: '/standar/:id', name: 'standar-detail', component: () => import('@/pages/StandarDetailPage.vue'), meta: { title: 'Detail Standar', roles: ['admin', 'penilai'] } },
	{ path: '/sesi', name: 'sesi-list', component: () => import('@/pages/SesiListPage.vue'), meta: { title: 'Daftar Sesi', roles: ['admin', 'penilai'], sidebar: true } },
	{ path: '/sesi/new', name: 'sesi-new', component: () => import('@/pages/SesiNewPage.vue'), meta: { title: 'Buat Sesi', roles: ['admin'] } },
	{ path: '/sesi/:id', name: 'sesi-detail', component: () => import('@/pages/SesiDetailPage.vue'), meta: { title: 'Detail Sesi', roles: ['admin', 'penilai'] } },
	{ path: '/sesi/:id/rekap', name: 'sesi-rekap', component: () => import('@/pages/SesiRekapPage.vue'), meta: { title: 'Rekap Nilai', roles: ['admin', 'penilai'] } },
	{ path: '/sesi/:id/nilai', name: 'sesi-nilai', component: () => import('@/pages/penilai/PenilaianListPage.vue'), meta: { title: 'Menilai', roles: ['penilai'] } },
	{ path: '/sesi/:id/nilai/:penugasanId', name: 'sesi-nilai-detail', component: () => import('@/pages/penilai/PenilaianDetailPage.vue'), meta: { title: 'Menilai ASN', roles: ['penilai'] } },
	{ path: '/sesi/:id/finalisasi', name: 'sesi-finalisasi', component: () => import('@/pages/FinalisasiPage.vue'), meta: { title: 'Finalisasi Sesi', roles: ['admin'] } },
	{ path: '/hasil', name: 'hasil', component: () => import('@/pages/HasilPage.vue'), meta: { title: 'Hasil Penilaian', roles: ['asn'], sidebar: true } },
	{ path: '/profil', name: 'profil', component: () => import('@/pages/ProfilSayaPage.vue'), meta: { title: 'Profil Saya', roles: ['asn'], sidebar: true } },
	{ path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFoundPage.vue'), meta: { title: 'Tidak Ditemukan', roles: ['admin', 'penilai', 'asn'] } }
]
