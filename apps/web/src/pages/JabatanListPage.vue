<template>
	<q-page class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div class="text-h5">Daftar Jabatan</div>
			<q-btn color="primary" label="Tambah Jabatan" icon="add" unelevated @click="openCreateDialog" />
		</div>

		<!-- Auto-Created Jabatan Banner -->
		<q-banner v-if="autoCount > 0" class="bg-warning text-dark q-mb-md" rounded>
			<template v-slot:avatar>
				<q-icon name="warning" color="dark" />
			</template>
			Terdapat <strong>{{ autoCount }}</strong> jabatan baru dari impor yang belum direview.
			<template v-slot:action>
				<q-btn flat color="dark" label="Review Jabatan" to="/jabatan/auto" />
			</template>
		</q-banner>

		<div class="row q-col-gutter-md q-mb-md">
			<div class="col-12 col-sm-6 col-md-4">
				<q-input v-model="filterText" outlined dense placeholder="Cari kode atau nama..." clearable />
			</div>
			<div class="col-12 col-sm-6 col-md-4">
				<q-select
					v-model="filterKelompok"
					:options="kelompokOptions"
					option-value="id"
					option-label="nama"
					label="Filter Kelompok"
					outlined
					dense
					emit-value
					map-options
					clearable
				/>
			</div>
		</div>

		<q-table
			:rows="filteredJabatan"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			:pagination="{ rowsPerPage: 15 }"
		>
			<template v-slot:body-cell-autoCreated="props">
				<q-td :props="props">
					<q-badge v-if="props.row.autoCreated" color="warning" text-color="dark" label="Auto-Import" />
					<span v-else class="text-subtle">-</span>
				</q-td>
			</template>

			<template v-slot:body-cell-actions="props">
				<q-td :props="props" class="q-gutter-x-xs">
					<q-btn flat round size="sm" color="primary" icon="visibility" :to="`/jabatan/${props.row.id}`">
						<q-tooltip>Detail Jabatan</q-tooltip>
					</q-btn>
					<q-btn flat round size="sm" color="primary" icon="edit" @click="openEditDialog(props.row)">
						<q-tooltip>Edit Jabatan</q-tooltip>
					</q-btn>
					<q-btn flat round size="sm" color="positive" icon="note_add" :to="`/standar/new?jabatanId=${props.row.id}`">
						<q-tooltip>Buat Standar</q-tooltip>
					</q-btn>
				</q-td>
			</template>
		</q-table>

		<!-- Dialog Create / Edit -->
		<q-dialog v-model="formDialog" persistent>
			<q-card style="min-width: 400px;">
				<q-card-section>
					<div class="text-h6">{{ editId ? 'Edit Jabatan' : 'Tambah Jabatan' }}</div>
				</q-card-section>

				<q-card-section class="q-gutter-y-sm q-pt-none">
					<q-input
						v-model="formKode"
						label="Kode Jabatan"
						outlined
						dense
						:disabled="!!editId"
						:rules="[val => !!val || 'Kode wajib diisi']"
					/>
					<q-input
						v-model="formNama"
						label="Nama Jabatan"
						outlined
						dense
						:rules="[val => !!val || 'Nama wajib diisi']"
					/>
					<q-select
						v-model="formKelompokId"
						:options="kelompokOptions"
						option-value="id"
						option-label="nama"
						label="Kelompok Jabatan"
						outlined
						dense
						emit-value
						map-options
						clearable
					/>
				</q-card-section>

				<q-card-actions align="right">
					<q-btn flat label="Batal" v-close-popup />
					<q-btn color="primary" label="Simpan" :loading="saving" unelevated @click="saveJabatan" />
				</q-card-actions>
			</q-card>
		</q-dialog>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { JabatanDTO, KelompokJabatanDTO } from '@hcdp/contract'

const $q = useQuasar()
const loading = ref(false)
const saving = ref(false)

const jabatanList = ref<JabatanDTO[]>([])
const kelompokOptions = ref<KelompokJabatanDTO[]>([])
const autoCount = ref(0)

const filterText = ref('')
const filterKelompok = ref<string | null>(null)

const formDialog = ref(false)
const editId = ref<string | null>(null)
const formKode = ref('')
const formNama = ref('')
const formKelompokId = ref<string | null>(null)

const columns = [
	{ name: 'kode', label: 'Kode', field: 'kode', align: 'left' as const, sortable: true },
	{ name: 'nama', label: 'Nama Jabatan', field: 'nama', align: 'left' as const, sortable: true },
	{ name: 'kelompok', label: 'Kelompok', field: (row: JabatanDTO) => getKelompokNama(row.kelompokJabatanId), align: 'left' as const },
	{ name: 'autoCreated', label: 'Status Import', field: 'autoCreated', align: 'center' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

function getKelompokNama(id: string | null) {
	if (!id) return '-'
	return kelompokOptions.value.find(k => k.id === id)?.nama || id
}

const filteredJabatan = computed(() => {
	return jabatanList.value.filter(j => {
		const matchText = !filterText.value || j.kode.toLowerCase().includes(filterText.value.toLowerCase()) || j.nama.toLowerCase().includes(filterText.value.toLowerCase())
		const matchKelompok = !filterKelompok.value || j.kelompokJabatanId === filterKelompok.value
		return matchText && matchKelompok
	})
})

async function fetchData() {
	loading.value = true
	try {
		const [jabRes, kelRes, autoRes] = await Promise.all([
			api.jabatan.list(),
			api.kelompokJabatan.list(),
			api.jabatan.auto()
		])
		jabatanList.value = jabRes.items
		kelompokOptions.value = kelRes.items
		autoCount.value = autoRes.items.length
	} catch (e) {
		console.error('Failed to fetch jabatan list', e)
	} finally {
		loading.value = false
	}
}

function openCreateDialog() {
	editId.value = null
	formKode.value = ''
	formNama.value = ''
	formKelompokId.value = null
	formDialog.value = true
}

function openEditDialog(row: JabatanDTO) {
	editId.value = row.id
	formKode.value = row.kode
	formNama.value = row.nama
	formKelompokId.value = row.kelompokJabatanId
	formDialog.value = true
}

async function saveJabatan() {
	if (!formKode.value.trim() || !formNama.value.trim()) return

	saving.value = true
	try {
		if (editId.value) {
			await api.jabatan.update(editId.value, {
				nama: formNama.value.trim(),
				kelompokJabatanId: formKelompokId.value
			})
			$q.notify({ type: 'positive', message: 'Jabatan berhasil diupdate' })
		} else {
			await api.jabatan.create({
				kode: formKode.value.trim(),
				nama: formNama.value.trim(),
				kelompokJabatanId: formKelompokId.value
			})
			$q.notify({ type: 'positive', message: 'Jabatan berhasil dibuat' })
		}
		formDialog.value = false
		fetchData()
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menyimpan jabatan' })
	} finally {
		saving.value = false
	}
}

onMounted(fetchData)
</script>
