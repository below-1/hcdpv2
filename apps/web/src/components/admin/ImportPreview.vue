<template>
	<div class="q-gutter-y-md">
		<!-- Summary Cards -->
		<div class="row q-col-gutter-md">
			<div class="col-12 col-sm-6 col-md-3">
				<q-card flat bordered class="bg-card-muted">
					<q-card-section>
						<div class="text-caption text-muted">Total Baris</div>
						<div class="text-h5">{{ data.batch.jumlahBaris }}</div>
					</q-card-section>
				</q-card>
			</div>
			<div class="col-12 col-sm-6 col-md-3">
				<q-card flat bordered class="bg-positive text-white">
					<q-card-section>
						<div class="text-caption">ASN Baru</div>
						<div class="text-h5">{{ data.batch.jumlahAsnBaru }}</div>
					</q-card-section>
				</q-card>
			</div>
			<div class="col-12 col-sm-6 col-md-3">
				<q-card flat bordered class="bg-primary text-dark">
					<q-card-section>
						<div class="text-caption">ASN Diupdate</div>
						<div class="text-h5">{{ data.batch.jumlahAsnDiupdate }}</div>
					</q-card-section>
				</q-card>
			</div>
			<div class="col-12 col-sm-6 col-md-3">
				<q-card flat bordered :class="data.batch.jumlahGagal > 0 ? 'bg-negative text-white' : 'bg-card-muted'">
					<q-card-section>
						<div class="text-caption" :class="{ 'text-muted': data.batch.jumlahGagal === 0 }">Gagal</div>
						<div class="text-h5">{{ data.batch.jumlahGagal }}</div>
					</q-card-section>
				</q-card>
			</div>
		</div>

		<!-- Jabatan Auto-Created Banner -->
		<q-banner v-if="data.autoCreatedJabatan.length > 0" class="bg-warning text-dark q-mt-md" rounded>
			<template v-slot:avatar>
				<q-icon name="warning" color="dark" />
			</template>
			Terdapat <strong>{{ data.autoCreatedJabatan.length }}</strong> jabatan baru yang otomatis dibuat dan perlu direview.
			<template v-slot:action>
				<q-btn flat color="dark" label="Review Jabatan" to="/jabatan/auto" />
			</template>
		</q-banner>

		<!-- Errors Table -->
		<q-table
			v-if="data.errors.length > 0"
			title="Error Baris"
			:rows="data.errors"
			:columns="columns"
			row-key="baris"
			flat
			bordered
			class="q-mt-md"
			:pagination="{ rowsPerPage: 10 }"
		/>

		<!-- Actions -->
		<div class="row justify-end q-mt-md">
			<q-btn color="primary" label="Selesai" @click="$emit('done')" unelevated />
		</div>
	</div>
</template>

<script setup lang="ts">
import type { ImportResponse } from '@hcdp/contract'

defineProps<{
	data: ImportResponse
}>()

defineEmits<{
	(e: 'done'): void
}>()

const columns = [
	{ name: 'baris', label: 'Baris', field: 'baris', align: 'left' as const, sortable: true },
	{ name: 'nip', label: 'NIP', field: 'nip', align: 'left' as const },
	{ name: 'error', label: 'Error', field: 'error', align: 'left' as const }
]
</script>
