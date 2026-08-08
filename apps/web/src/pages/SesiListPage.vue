<template>
	<q-page class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div class="text-h5">Daftar Sesi Penilaian</div>
			<q-btn v-if="role === 'admin'" color="primary" label="Buat Sesi Baru" icon="add" to="/sesi/new" unelevated />
		</div>

		<q-table
			:rows="sesiList"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			:pagination="{ rowsPerPage: 10 }"
		>
			<template v-slot:body-cell-status="props">
				<q-td :props="props">
					<q-badge :color="getStatusColor(props.row.status)">
						{{ getStatusLabel(props.row.status) }}
					</q-badge>
				</q-td>
			</template>

			<template v-slot:body-cell-actions="props">
				<q-td :props="props" class="q-gutter-x-xs">
					<q-btn
						v-if="role === 'admin' && props.row.status === 'menunggu_finalisasi'"
						color="warning"
						text-color="dark"
						size="sm"
						icon="gavel"
						label="Finalisasi"
						:to="`/sesi/${props.row.id}/finalisasi`"
						unelevated
					/>
					<q-btn
						v-if="role === 'penilai' && (props.row.status === 'aktif' || props.row.status === 'menunggu_finalisasi')"
						color="primary"
						size="sm"
						icon="edit"
						label="Menilai"
						:to="`/sesi/${props.row.id}/nilai`"
						unelevated
					/>
					<q-btn flat round size="sm" color="primary" icon="visibility" :to="`/sesi/${props.row.id}`">
						<q-tooltip>Detail Sesi</q-tooltip>
					</q-btn>
				</q-td>
			</template>
		</q-table>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api } from '@/api/client'
import { useRoleStore } from '@/stores/role'
import type { SesiDTO } from '@hcdp/contract'

const roleStore = useRoleStore()
const role = computed(() => roleStore.role)
const loading = ref(false)
const sesiList = ref<SesiDTO[]>([])

const columns = [
	{ name: 'nama', label: 'Nama Sesi', field: 'nama', align: 'left' as const, sortable: true },
	{ name: 'periode', label: 'Periode', field: (row: SesiDTO) => row.periode || '-', align: 'left' as const, sortable: true },
	{ name: 'status', label: 'Status', field: 'status', align: 'center' as const, sortable: true },
	{ name: 'createdAt', label: 'Tanggal Dibuat', field: 'createdAt', align: 'left' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

function getStatusColor(status: string) {
	switch (status) {
		case 'draft': return 'grey'
		case 'aktif': return 'positive'
		case 'menunggu_finalisasi': return 'warning'
		case 'selesai': return 'blue'
		default: return 'grey'
	}
}

function getStatusLabel(status: string) {
	switch (status) {
		case 'draft': return 'Draft'
		case 'aktif': return 'Aktif'
		case 'menunggu_finalisasi': return 'Menunggu Finalisasi'
		case 'selesai': return 'Selesai'
		default: return status
	}
}

async function fetchData() {
	loading.value = true
	try {
		const res = await api.sesi.list()
		sesiList.value = res.items
	} catch (e) {
		console.error('Failed to fetch sesi list', e)
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
