<template>
	<q-card flat bordered class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div>
				<div class="text-h6">{{ hasil.sesiNama }}</div>
				<div class="text-caption text-muted">Sesi Penilaian Difinalisasi</div>
			</div>
			<q-badge color="positive">
				Selesai
			</q-badge>
		</div>

		<div class="row q-col-gutter-md">
			<!-- Bidang Subtotal -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">Kompetensi Bidang</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ hasil.skor.bidang !== null ? `${hasil.skor.bidang}%` : '-' }}
						</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Manajerial -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">Manajerial</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ hasil.skor.manajerial !== null ? `${hasil.skor.manajerial}%` : '-' }}
						</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- 360 -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">360° Assessment</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ hasil.skor['360'] !== null ? `${hasil.skor['360']}%` : '-' }}
						</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Diklat & Syarat -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">Diklat & Syarat</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ (hasil.skor.diklat !== null ? hasil.skor.diklat : 0) + (hasil.skor.syarat !== null ? hasil.skor.syarat : 0) }}%
						</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Potensi -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">Potensi</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ hasil.skor.potensi !== null ? `${hasil.skor.potensi}` : '-' }}
						</div>
					</q-card-section>
				</q-card>
			</div>

			<!-- Skor Agregasi -->
			<div class="col-12 col-sm-6 col-md-2">
				<q-card flat bordered class="bg-card-muted text-center">
					<q-card-section>
						<div class="text-caption text-muted">Skor Agregasi</div>
						<div class="text-subtitle1 text-weight-bold text-primary">
							{{ hasil.skor.final !== null && hasil.skor.final !== undefined ? hasil.skor.final : '-' }}
						</div>
					</q-card-section>
				</q-card>
			</div>
		</div>

		<div class="row q-mt-md items-center q-gutter-sm">
			<div v-if="hasil.kategoriPotensi" class="text-caption text-muted">Kategori Potensi: <span class="text-weight-bold">{{ hasil.kategoriPotensi }}</span></div>
			<BoxChip v-if="hasil.box !== null" :box="hasil.box" />
		</div>
	</q-card>
</template>

<script setup lang="ts">
import type { HasilSesi } from '@hcdp/contract'
import BoxChip from '@/components/BoxChip.vue'

defineProps<{
	hasil: HasilSesi
}>()
</script>
