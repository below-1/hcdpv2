<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Terjadi kesalahan saat memuat detail Jabatan.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>
		<template v-else-if="jabatan">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" to="/jabatan" class="q-mr-sm" />
					<div>
						<div class="text-h5">
							{{ jabatan.nama }}
							<q-badge v-if="jabatan.autoCreated" color="warning" text-color="dark" label="Auto-Import" class="q-ml-sm" />
						</div>
						<div class="text-caption text-grey-8">Kode: {{ jabatan.kode }}</div>
					</div>
				</div>
				<q-btn color="primary" icon="note_add" label="Buat Standar Baru" :to="`/standar/new?jabatanId=${jabatan.id}`" unelevated />
			</div>

			<!-- Jabatan Info Card -->
			<q-card flat bordered class="q-mb-lg">
				<q-card-section>
					<div class="row q-col-gutter-md">
						<div class="col-12 col-md-6">
							<div class="text-caption text-grey-8">Kode Jabatan</div>
							<div class="text-body1 q-mb-sm">{{ jabatan.kode }}</div>

							<div class="text-caption text-grey-8">Nama Jabatan</div>
							<div class="text-body1 q-mb-sm">{{ jabatan.nama }}</div>
						</div>
						<div class="col-12 col-md-6">
							<div class="text-caption text-grey-8">Kelompok Jabatan</div>
							<div class="text-body1 q-mb-sm">{{ kelompokNama || '-' }}</div>

							<div class="text-caption text-grey-8">Status Import</div>
							<div class="text-body1 q-mb-sm">
								<q-badge v-if="jabatan.autoCreated" color="warning" text-color="dark">Auto-Created (Perlu Review)</q-badge>
								<q-badge v-else color="positive">Terkonfirmasi</q-badge>
							</div>
						</div>
					</div>
				</q-card-section>
			</q-card>

			<!-- Standar Versions Table -->
			<div class="text-h6 q-mb-sm">Riwayat Versi Standar Jabatan</div>
			<q-table
				:rows="standarList"
				:columns="standarColumns"
				row-key="id"
				flat
				bordered
				:pagination="{ rowsPerPage: 10 }"
			>
				<template v-slot:body-cell-versi="props">
					<q-td :props="props">
						<strong>Versi {{ props.row.versi }}</strong>
					</q-td>
				</template>

				<template v-slot:body-cell-aktif="props">
					<q-td :props="props">
						<q-badge :color="props.row.aktif ? 'positive' : 'grey'">
							{{ props.row.aktif ? 'Aktif' : 'Non-Aktif' }}
						</q-badge>
					</q-td>
				</template>

				<template v-slot:body-cell-createdAt="props">
					<q-td :props="props">
						{{ new Date(props.row.createdAt).toLocaleDateString('id-ID') }}
					</q-td>
				</template>

				<template v-slot:body-cell-actions="props">
					<q-td :props="props">
						<q-btn flat round size="sm" color="primary" icon="visibility" :to="`/standar/${props.row.id}`">
							<q-tooltip>Lihat Standar</q-tooltip>
						</q-btn>
					</q-td>
				</template>
			</q-table>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/api/client'
import type { JabatanDTO, StandarDTO } from '@hcdp/contract'

const route = useRoute()
const loading = ref(true)
const error = ref(false)

const jabatan = ref<JabatanDTO | null>(null)
const kelompokNama = ref<string | null>(null)
const standarList = ref<StandarDTO[]>([])

const standarColumns = [
	{ name: 'versi', label: 'Versi', field: 'versi', align: 'left' as const, sortable: true },
	{ name: 'aktif', label: 'Status', field: 'aktif', align: 'center' as const },
	{ name: 'createdAt', label: 'Tanggal Dibuat', field: 'createdAt', align: 'left' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		const id = route.params.id as string
		const [jabRes, kelRes, standarRes] = await Promise.all([
			api.jabatan.detail(id),
			api.kelompokJabatan.list(),
			api.standar.list()
		])
		jabatan.value = jabRes
		const kel = kelRes.items.find(k => k.id === jabRes.kelompokJabatanId)
		kelompokNama.value = kel ? kel.nama : '-'
		standarList.value = standarRes.items.filter(s => s.jabatanId === id)
	} catch (e) {
		console.error('Failed to load Jabatan detail', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
