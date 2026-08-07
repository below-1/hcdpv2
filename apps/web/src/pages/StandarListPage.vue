<template>
	<q-page class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div class="text-h5">Daftar Standar Kompetensi</div>
			<q-btn color="primary" label="Buat Standar" icon="add" to="/standar/new" unelevated />
		</div>

		<div class="row q-col-gutter-md q-mb-md">
			<div class="col-12 col-sm-6 col-md-4">
				<q-input v-model="filterText" outlined dense placeholder="Cari nama jabatan..." clearable />
			</div>
			<div class="col-12 col-sm-6 col-md-4">
				<q-select
					v-model="filterJabatan"
					:options="jabatanOptions"
					option-value="id"
					option-label="nama"
					label="Filter Jabatan"
					outlined
					dense
					emit-value
					map-options
					clearable
				/>
			</div>
			<div class="col-12 col-sm-6 col-md-4">
				<q-select
					v-model="filterStatus"
					:options="[
						{ label: 'Semua Status', value: null },
						{ label: 'Aktif', value: true },
						{ label: 'Draft / Non-Aktif', value: false }
					]"
					option-value="value"
					option-label="label"
					label="Filter Status"
					outlined
					dense
					emit-value
					map-options
				/>
			</div>
		</div>

		<q-table
			:rows="filteredStandar"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			:pagination="{ rowsPerPage: 15 }"
		>
			<template v-slot:body-cell-versi="props">
				<q-td :props="props">
					<strong>Versi {{ props.row.versi }}</strong>
				</q-td>
			</template>

			<template v-slot:body-cell-aktif="props">
				<q-td :props="props">
					<q-badge :color="props.row.aktif ? 'positive' : 'grey'">
						{{ props.row.aktif ? 'Aktif' : 'Draft' }}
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
						<q-tooltip>Lihat Detail</q-tooltip>
					</q-btn>
				</q-td>
			</template>
		</q-table>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api } from '@/api/client'
import type { JabatanDTO, StandarDTO } from '@hcdp/contract'

const loading = ref(false)
const standarList = ref<StandarDTO[]>([])
const jabatanOptions = ref<JabatanDTO[]>([])

const filterText = ref('')
const filterJabatan = ref<string | null>(null)
const filterStatus = ref<boolean | null>(null)

const columns = [
	{ name: 'jabatan', label: 'Jabatan', field: (row: StandarDTO) => getJabatanNama(row.jabatanId), align: 'left' as const, sortable: true },
	{ name: 'versi', label: 'Versi', field: 'versi', align: 'left' as const, sortable: true },
	{ name: 'aktif', label: 'Status', field: 'aktif', align: 'center' as const, sortable: true },
	{ name: 'createdAt', label: 'Tanggal Dibuat', field: 'createdAt', align: 'left' as const, sortable: true },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

function getJabatanNama(id: string) {
	return jabatanOptions.value.find(j => j.id === id)?.nama || id
}

const filteredStandar = computed(() => {
	return standarList.value.filter(s => {
		const jabNama = getJabatanNama(s.jabatanId).toLowerCase()
		const matchText = !filterText.value || jabNama.includes(filterText.value.toLowerCase())
		const matchJabatan = !filterJabatan.value || s.jabatanId === filterJabatan.value
		const matchStatus = filterStatus.value === null || s.aktif === filterStatus.value
		return matchText && matchJabatan && matchStatus
	})
})

async function fetchData() {
	loading.value = true
	try {
		const [standarRes, jabRes] = await Promise.all([
			api.standar.list(),
			api.jabatan.list()
		])
		standarList.value = standarRes.items
		jabatanOptions.value = jabRes.items
	} catch (e) {
		console.error('Failed to fetch standar list', e)
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
