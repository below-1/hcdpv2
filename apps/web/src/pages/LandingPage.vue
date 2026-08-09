<template>
	<q-page class="landing">
		<!-- Hero -->
		<section class="landing-hero">
			<div class="landing-hero__inner column items-center text-center">
				<div class="reveal" style="animation-delay: 0ms">
					<div class="eyebrow q-mb-lg">Sistem Penilaian Kompetensi ASN</div>
				</div>
				<div class="reveal" style="animation-delay: 90ms">
					<BrandLogo :size="104" stacked subtitle="Penilaian Kompetensi ASN" class="q-mb-lg" />
				</div>
				<h1 class="landing-hero__title reveal" style="animation-delay: 180ms">
					Menilai kompetensi.<br />
					<span class="text-primary">Menuntun pengembangan.</span>
				</h1>
				<p class="landing-hero__lead reveal" style="animation-delay: 270ms">
					Platform terpadu untuk menyelenggarakan penilaian kompetensi ASN — dari standar jabatan,
					sesi penilaian, hingga rekap predikat akhir yang objektif dan terukur.
				</p>
				<div class="row items-center q-gutter-md reveal" style="animation-delay: 360ms">
					<q-btn to="/login" unelevated color="primary" size="lg" label="Masuk ke Aplikasi" class="landing-hero__cta" />
					<q-btn tag="a" href="#fitur" flat size="lg" label="Pelajari Lebih Lanjut" icon-right="arrow_downward" class="text-foreground" />
				</div>
			</div>
		</section>

		<!-- Fitur -->
		<section id="fitur" class="landing-section">
			<div class="landing-section__inner">
				<div class="text-center q-mb-xl">
					<div class="eyebrow q-mb-sm">Fitur Utama</div>
					<h2 class="text-h3 q-mb-sm">Satu alur, seluruh siklus penilaian</h2>
					<p class="landing-section__lead">Dari menyusun standar hingga ASN melihat hasilnya — tanpa meninggalkan aplikasi.</p>
				</div>

				<div class="row q-col-gutter-md">
					<div v-for="f in features" :key="f.title" class="col-12 col-sm-6 col-lg-3">
						<q-card flat bordered class="landing-feature">
							<q-card-section class="q-pa-lg">
								<div class="landing-feature__icon q-mb-md">
									<q-icon :name="f.icon" size="26px" />
								</div>
								<div class="text-subtitle1 text-weight-bold q-mb-xs">{{ f.title }}</div>
								<p class="landing-feature__desc">{{ f.desc }}</p>
							</q-card-section>
						</q-card>
					</div>
				</div>
			</div>
		</section>

		<!-- Alur Kerja -->
		<section class="landing-section landing-section--muted">
			<div class="landing-section__inner">
				<div class="text-center q-mb-xl">
					<div class="eyebrow q-mb-sm">Alur Kerja</div>
					<h2 class="text-h3 q-mb-sm">Empat langkah menuju penilaian yang objektif</h2>
				</div>

				<div class="row q-col-gutter-md">
					<div v-for="(s, i) in steps" :key="s.title" class="col-12 col-sm-6 col-lg-3">
						<div class="landing-step">
							<span class="landing-step__num">{{ i + 1 }}</span>
							<div class="text-subtitle1 text-weight-bold q-mb-xs">{{ s.title }}</div>
							<p class="landing-step__desc">{{ s.desc }}</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	</q-page>
</template>

<script setup lang="ts">
import BrandLogo from '@/components/brand/BrandLogo.vue'

const features = [
	{
		icon: 'rule',
		title: 'Standar Kompetensi',
		desc: 'Profil kompetensi per jabatan, ber-versi dengan satu versi aktif untuk setiap jabatan.'
	},
	{
		icon: 'fact_check',
		title: 'Sesi Penilaian',
		desc: 'Bentuk sesi, tugaskan ASN ke penilai, dan pantau progres penilaian secara langsung.'
	},
	{
		icon: 'troubleshoot',
		title: 'Enam Dimensi',
		desc: 'Bidang, Manajerial, 360, Diklat, Syarat Jabatan, dan Potensi — dinilai dalam satu tempat.'
	},
	{
		icon: 'assessment',
		title: 'Rekap & Predikat',
		desc: 'Agregasi nilai otomatis menjadi predikat akhir yang konsisten dan bisa dipertanggungjawabkan.'
	}
]

const steps = [
	{ title: 'Siapkan Standar', desc: 'Susun profil kompetensi dan syarat jabatan untuk seluruh jabatan.' },
	{ title: 'Bentuk Sesi', desc: 'Admin membuat sesi penilaian dan menugaskan ASN kepada penilai.' },
	{ title: 'Penilai Menilai', desc: 'Penilai menilai kompetensi ASN berdasarkan snapshot standar & data ASN.' },
	{ title: 'Finalisasi & Hasil', desc: 'Admin memfinalisasi, lalu ASN melihat hasil akhir penilaiannya.' }
]
</script>

<style lang="scss">
.landing-hero {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 96px 24px 120px;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse 70% 55% at 50% -12%, color-mix(in oklch, var(--q-primary) 20%, transparent), transparent 65%),
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E");
		pointer-events: none;
	}

	&__inner {
		max-width: 760px;
		width: 100%;
	}

	&__title {
		font-size: clamp(34px, 6vw, 52px);
		font-weight: 800;
		letter-spacing: -0.025em;
		line-height: 1.12;
		margin: 0 0 20px;
	}

	&__lead {
		max-width: 560px;
		margin: 0 auto 36px;
		font-size: 16.5px;
		line-height: 1.65;
		color: var(--hcdp-muted-foreground);
	}

	&__cta {
		border-radius: $control-radius;
	}
}

.landing-section {
	padding: 88px 24px;

	&__inner {
		max-width: 1120px;
		margin: 0 auto;
	}

	&__lead {
		max-width: 520px;
		margin: 0 auto;
		color: var(--hcdp-muted-foreground);
	}

	&--muted {
		background-color: var(--hcdp-card-muted);
		border-top: 1px solid var(--hcdp-separator);
		border-bottom: 1px solid var(--hcdp-separator);
	}
}

.landing-feature {
	height: 100%;
	transition: transform 0.2s ease, border-color 0.2s ease;

	&:hover {
		transform: translateY(-4px);
		border-color: var(--q-primary);
	}

	&__icon {
		width: 52px;
		height: 52px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: color-mix(in oklch, var(--q-primary) 14%, transparent);
		color: var(--q-primary);
	}

	&__desc {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.6;
		color: var(--hcdp-muted-foreground);
	}
}

.landing-step {
	height: 100%;
	border: 1px solid var(--hcdp-separator);
	border-radius: $card-radius;
	background: var(--hcdp-card);
	padding: 22px;
	position: relative;

	&__num {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 30px;
		height: 30px;
		border-radius: $pill-radius;
		background: var(--q-primary);
		color: $primary-foreground;
		font-weight: 800;
		font-size: 14px;
		margin-bottom: 14px;
	}

	&__desc {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.6;
		color: var(--hcdp-muted-foreground);
	}
}

.reveal {
	opacity: 0;
	animation: landing-rise 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes landing-rise {
	from {
		opacity: 0;
		transform: translateY(18px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
