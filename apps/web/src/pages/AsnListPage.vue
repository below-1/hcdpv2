<template>
	<q-page class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div class="text-h5">Daftar ASN</div>
			<q-btn color="primary" label="Impor ASN" to="/asn/import" unelevated />
		</div>

		<div class="row q-col-gutter-md q-mb-md">
			<div class="col-12 col-md-4">
				<q-input v-model="searchQuery" outlined dense placeholder="Cari NIP atau Nama..." clearable @update:model-value="onSearch" />
			</div>
			<div class="col-12 col-md-4">
				<q-select
					v-model="selectedJabatan"
					:options="jabatanOptions"
					option-value="id"
					option-label="nama"
					outlined
					dense
					emit-value
					map-options
					clearable
					placeholder="Semua Jabatan"
					@update:model-value="fetchData"
				/>
			</div>
		</div>

		<q-table
			:rows="asnList"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			v-model:pagination="pagination"
			@request="onRequest"
		>
			<template v-slot:body-cell-actions="props">
				<q-td :props="props" class="q-gutter-x-xs">
					<q-btn flat round size="sm" color="primary" icon="visibility" :to="`/asn/${props.row.id}`" />
					<q-btn v-if="role === 'admin'" flat round size="sm" color="warning" icon="edit" @click="openEditModal(props.row)" />
				</q-td>
			</template>
		</q-table>

		<AsnEditModal
			v-model="showEditModal"
			:asn="editingAsn"
			:jabatan-list="jabatanOptions"
			@updated="fetchData"
		/>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api } from '@/api/client'
import { useRoleStore } from '@/stores/role'
import type { AsnDTO, JabatanDTO } from '@hcdp/contract'
import AsnEditModal from '@/components/asn/AsnEditModal.vue'

const roleStore = useRoleStore()
const role = computed(() => roleStore.role)

const loading = ref(false)
const asnList = ref<AsnDTO[]>([])
const jabatanOptions = ref<JabatanDTO[]>([])

const showEditModal = ref(false)
const editingAsn = ref<AsnDTO | null>(null)

function openEditModal(asn: AsnDTO) {
	editingAsn.value = asn
	showEditModal.value = true
}

const searchQuery = ref('')
const selectedJabatan = ref<string | null>(null)
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const pagination = ref({
	page: 1,
	rowsPerPage: 10,
	rowsNumber: 0
})

const columns = [
	{ name: 'nip', label: 'NIP', field: 'nip', align: 'left' as const },
	{ name: 'nama', label: 'Nama', field: 'nama', align: 'left' as const },
	{ name: 'jabatan', label: 'Jabatan', field: (row: AsnDTO) => row.jabatanId ? jabatanOptions.value.find(j => j.id === row.jabatanId)?.nama || row.jabatanId : '-', align: 'left' as const },
	{ name: 'pangkat', label: 'Pangkat/Gol', field: (row: AsnDTO) => row.pangkat ? `${row.pangkat} / ${row.golonganRuang || '-'}` : '-', align: 'left' as const },
	{ name: 'unit', label: 'Unit', field: (row: AsnDTO) => row.unitOrganisasi || '-', align: 'left' as const },
	{ name: 'kategori', label: 'Nilai SKP', field: (row: AsnDTO) => row.kategoriNilaiSKP || '-', align: 'left' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

async function loadJabatan() {
	try {
		const res = await api.jabatan.list()
		jabatanOptions.value = res.items
	} catch (e) {
		console.error('Failed to load jabatan', e)
	}
}

async function fetchData() {
	loading.value = true
	try {
		const params: { q?: string; jabatanId?: string; page?: number; pageSize?: number } = {
			page: pagination.value.page,
			pageSize: pagination.value.rowsPerPage
		}
		if (searchQuery.value) params.q = searchQuery.value
		if (selectedJabatan.value) params.jabatanId = selectedJabatan.value

		const res = await api.asn.list(params)
		asnList.value = res.items
		pagination.value.rowsNumber = res.meta.total
	} catch (e) {
		console.error('Failed to fetch ASN list', e)
	} finally {
		loading.value = false
	}
}

function onSearch() {
	if (searchTimeout) clearTimeout(searchTimeout)
	searchTimeout = setTimeout(() => {
		pagination.value.page = 1
		fetchData()
	}, 300)
}

function onRequest(props: { pagination: { page: number; rowsPerPage: number } }) {
	const { page, rowsPerPage } = props.pagination
	pagination.value.page = page
	pagination.value.rowsPerPage = rowsPerPage
	fetchData()
}

onMounted(() => {
	loadJabatan()
	fetchData()
})
</script>
