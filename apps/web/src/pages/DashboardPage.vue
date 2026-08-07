<template>
	<q-page class="q-pa-md">
		<div class="text-h5 q-mb-md">Dashboard</div>

		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error" class="text-negative q-pa-md text-center">
			Gagal memuat dashboard. <q-btn flat color="primary" label="Coba Lagi" @click="fetchData" />
		</div>
		<template v-else-if="stats">
			<!-- StatCards -->
			<div class="row q-col-gutter-md q-mb-lg">
				<div class="col-12 col-sm-6 col-md-3">
					<q-card flat bordered>
						<q-card-section>
							<div class="text-caption text-grey-8">Total ASN</div>
							<div class="text-h4 text-primary">{{ stats.jumlahAsn }}</div>
						</q-card-section>
					</q-card>
				</div>
				<div class="col-12 col-sm-6 col-md-3">
					<q-card flat bordered>
						<q-card-section>
							<div class="text-caption text-grey-8">Sesi Aktif</div>
							<div class="text-h4 text-positive">{{ stats.sesiAktif }}</div>
						</q-card-section>
					</q-card>
				</div>
				<div class="col-12 col-sm-6 col-md-3">
					<q-card flat bordered>
						<q-card-section>
							<div class="text-caption text-grey-8">Penugasan Disubmit</div>
							<div class="text-h4 text-info">{{ stats.penugasanDisubmit }}</div>
						</q-card-section>
					</q-card>
				</div>
				<div class="col-12 col-sm-6 col-md-3">
					<q-card flat bordered>
						<q-card-section>
							<div class="text-caption text-grey-8">Menunggu Finalisasi</div>
							<div class="text-h4 text-warning">{{ stats.menungguFinalisasi }}</div>
						</q-card-section>
					</q-card>
				</div>
			</div>

			<!-- Latest Sesi Table -->
			<div class="text-h6 q-mb-sm">Sesi Terbaru</div>
			<q-table
				:rows="stats.sesiTerbaru"
				:columns="sesiColumns"
				row-key="id"
				flat
				bordered
				:pagination="{ rowsPerPage: 5 }"
			>
				<template v-slot:body-cell-status="props">
					<q-td :props="props">
						<q-badge :color="props.row.status === 'aktif' ? 'positive' : 'grey'">
							{{ props.row.status }}
						</q-badge>
					</q-td>
				</template>
				<template v-slot:body-cell-progres="props">
					<q-td :props="props">
						<div class="row items-center no-wrap">
							<q-linear-progress
								:value="props.row.progres.total > 0 ? props.row.progres.disubmit / props.row.progres.total : 0"
								color="primary"
								class="q-mr-sm"
								style="width: 100px"
							/>
							<span class="text-caption">{{ props.row.progres.disubmit }} / {{ props.row.progres.total }}</span>
						</div>
					</q-td>
				</template>
			</q-table>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/api/client'
import type { DashboardResponse } from '@hcdp/contract'

const loading = ref(true)
const error = ref(false)
const stats = ref<DashboardResponse | null>(null)

const sesiColumns = [
	{ name: 'nama', label: 'Nama Sesi', field: 'nama', align: 'left' as const },
	{ name: 'periode', label: 'Periode', field: 'periode', align: 'left' as const },
	{ name: 'status', label: 'Status', field: 'status', align: 'left' as const },
	{ name: 'progres', label: 'Progress Penilaian', field: 'progres', align: 'left' as const }
]

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		stats.value = await api.dashboard()
	} catch (err) {
		error.value = true
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
