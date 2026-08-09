<template>
	<q-page class="about">
		<section class="about-hero">
			<div class="about-hero__inner">
				<div class="eyebrow q-mb-sm">Tentang</div>
				<h1 class="text-h2 q-mb-md">Penilaian kompetensi ASN yang objektif dan terukur</h1>
				<p class="about-hero__lead">
					hcdpv2 adalah sistem untuk mengelola penilaian kompetensi Aparatur Sipil Negara — dari
					menyusun standar jabatan, menyelenggarakan sesi penilaian oleh penilai, hingga menyajikan
					hasil akhir bagi ASN. Satu alur, satu sumber data, hasil yang konsisten.
				</p>
			</div>
		</section>

		<section class="about-section">
			<div class="about-section__inner">
				<div class="text-center q-mb-xl">
					<div class="eyebrow q-mb-sm">Prinsip</div>
					<h2 class="text-h3 q-mb-sm">Mengapa hcdpv2</h2>
				</div>
				<div class="row q-col-gutter-md">
					<div v-for="v in values" :key="v.title" class="col-12 col-sm-4">
						<div class="about-value">
							<q-icon :name="v.icon" color="primary" size="26px" class="q-mb-md" />
							<div class="text-subtitle1 text-weight-bold q-mb-xs">{{ v.title }}</div>
							<p class="about-value__desc">{{ v.desc }}</p>
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="about-section about-section--muted">
			<div class="about-section__inner">
				<div class="text-center q-mb-xl">
					<div class="eyebrow q-mb-sm">Dimensi Penilaian</div>
					<h2 class="text-h3 q-mb-sm">Enam dimensi, satu predikat</h2>
					<p class="about-section__lead">Setiap dimensi menghasilkan skor tersendiri, lalu diagregasikan menjadi predikat akhir.</p>
				</div>
				<div class="row q-col-gutter-md">
					<div v-for="d in dimensions" :key="d.title" class="col-12 col-sm-6 col-lg-4">
						<div class="about-dimension">
							<div class="text-subtitle1 text-weight-bold q-mb-xs">{{ d.title }}</div>
							<p class="about-dimension__desc">{{ d.desc }}</p>
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="about-section">
			<div class="about-section__inner">
				<div class="text-center q-mb-xl">
					<div class="eyebrow q-mb-sm">Untuk Siapa</div>
					<h2 class="text-h3 q-mb-sm">Tiga peran, satu alur</h2>
				</div>
				<div class="row q-col-gutter-md">
					<div v-for="r in roles" :key="r.title" class="col-12 col-sm-4">
						<div class="about-role">
							<q-icon :name="r.icon" size="24px" class="q-mb-md" :color="r.color" />
							<div class="text-subtitle1 text-weight-bold q-mb-xs">{{ r.title }}</div>
							<p class="about-role__desc">{{ r.desc }}</p>
						</div>
					</div>
				</div>

				<div class="text-center q-mt-xl">
					<q-btn to="/login" unelevated color="primary" size="lg" label="Masuk ke Aplikasi" />
				</div>
			</div>
		</section>
	</q-page>
</template>

<script setup lang="ts">
const values = [
	{
		icon: 'straighten',
		title: 'Terukur',
		desc: 'Setiap kompetensi dinilai terhadap standar jabatan yang baku — bukan sekadar kesan.'
	},
	{
		icon: 'balance',
		title: 'Objektif',
		desc: 'Skor diagregasikan dari item penilaian dengan aturan konversi yang konsisten.'
	},
	{
		icon: 'visibility',
		title: 'Transparan',
		desc: 'ASN dapat melihat hasil penilaiannya, dan admin dapat menelusuri dasar setiap nilai.'
	}
]

const dimensions = [
	{ title: 'Bidang', desc: 'Penguasaan kompetensi teknis jabatan (8 butir, level wajib).' },
	{ title: 'Manajerial', desc: 'Kemampuan manajerial sesuai standar kelompok jabatan.' },
	{ title: '360', desc: 'Persepsi multi-sumber atas kompetensi kepemimpinan & kerja sama.' },
	{ title: 'Diklat Kompetensi', desc: 'Kesesuaian diklat teknis, manajerial, dan fungsional.' },
	{ title: 'Syarat Jabatan', desc: 'Pengalaman, pangkat, pendidikan, bidang ilmu, dan predikat SKP.' },
	{ title: 'Potensi', desc: 'Potensi berkembang ASN dinilai dari 13 butir skala 0–100.' }
]

const roles = [
	{
		icon: 'admin_panel_settings',
		color: 'negative',
		title: 'Admin',
		desc: 'Mengelola data ASN, standar jabatan, dan sesi; memfinalisasi hasil.'
	},
	{
		icon: 'rate_review',
		color: 'primary',
		title: 'Penilai',
		desc: 'Menilai kompetensi ASN dalam sesi yang ditugaskan dengan data terkunci.'
	},
	{
		icon: 'badge',
		color: 'positive',
		title: 'ASN',
		desc: 'Melihat hasil penilaian dan profil kompetensinya setelah sesi difinalisasi.'
	}
]
</script>

<style lang="scss">
.about-hero {
	padding: 88px 24px 72px;
	position: relative;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse 60% 50% at 50% -10%, color-mix(in oklch, var(--q-primary) 16%, transparent), transparent 65%);
		pointer-events: none;
	}

	&__inner {
		max-width: 760px;
		margin: 0 auto;
		position: relative;
	}

	&__lead {
		max-width: 620px;
		font-size: 16px;
		line-height: 1.7;
		color: var(--hcdp-muted-foreground);
		margin: 0;
	}
}

.about-section {
	padding: 80px 24px;

	&__inner {
		max-width: 1120px;
		margin: 0 auto;
	}

	&__lead {
		max-width: 540px;
		margin: 0 auto;
		color: var(--hcdp-muted-foreground);
	}

	&--muted {
		background-color: var(--hcdp-card-muted);
		border-top: 1px solid var(--hcdp-separator);
		border-bottom: 1px solid var(--hcdp-separator);
	}
}

.about-value,
.about-role {
	height: 100%;
	border: 1px solid var(--hcdp-separator);
	border-radius: $card-radius;
	background: var(--hcdp-card);
	padding: 24px;

	&__desc {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.65;
		color: var(--hcdp-muted-foreground);
	}
}

.about-dimension {
	height: 100%;
	padding: 18px 20px;
	border-left: 3px solid var(--q-primary);
	background: var(--hcdp-card);
	border-radius: 8px;

	&__desc {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.6;
		color: var(--hcdp-muted-foreground);
	}
}
</style>
