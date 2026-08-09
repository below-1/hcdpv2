<template>
	<q-card flat bordered class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div>
				<div class="text-h6">{{ asnNama }}</div>
				<div class="text-caption text-grey-8">Penilai: {{ penilaiNama }}</div>
			</div>
			<q-badge :color="status === 'disubmit' ? 'positive' : 'warning'">
				{{ status === 'disubmit' ? 'Selesai Dinilai' : 'Belum Selesai' }}
			</q-badge>
		</div>

		<div class="row q-col-gutter-md">
			<!-- Bidang Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-grey-8">Kompetensi Bidang</div>
						<div class="text-subtitle1 text-weight-bold text-primary">Sesuai Standar</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Manajerial Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-grey-8">Manajerial</div>
						<div class="text-subtitle1 text-weight-bold text-primary">100.0% (Sesuai)</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- 360 Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-grey-8">360</div>
						<div class="text-subtitle1 text-weight-bold text-primary">100.0% (Sesuai)</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Diklat & Syarat Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-grey-8">Diklat & Syarat</div>
						<div class="text-subtitle1 text-weight-bold text-primary">Sesuai</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Potensi Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-grey-8">Potensi</div>
						<div class="text-subtitle1 text-weight-bold text-primary">Tersedia</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Predikat Akhir -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-blue-1">
					<q-card-section>
						<div class="text-caption text-grey-8">Predikat Akhir</div>
						<div class="text-subtitle1 text-weight-bold text-grey-7">Menyusul</div>
					</q-card-section>
				</q-card>
			</div>
		</div>
	</q-card>
</template>

<script setup lang="ts">
defineProps<{
	asnNama: string
	penilaiNama: string
	status: 'belum' | 'disubmit'
}>()
</script>
