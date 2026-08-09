<template>
	<q-page class="q-pa-md">
		<div class="row items-center justify-between q-mb-md">
			<div class="text-h5">Kelompok Jabatan</div>
			<q-btn color="primary" label="Tambah Kelompok" icon="add" unelevated @click="openCreateDialog" />
		</div>

		<q-table
			:rows="kelompokList"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			:pagination="{ rowsPerPage: 15 }"
		>
			<template v-slot:body-cell-defaults="props">
				<q-td :props="props">
					<q-badge :color="props.row.defaultKompetensi.length > 0 ? 'positive' : 'warning'">
						{{ props.row.defaultKompetensi.length }} Kompetensi
					</q-badge>
				</q-td>
			</template>

			<template v-slot:body-cell-actions="props">
				<q-td :props="props" class="q-gutter-x-xs">
					<q-btn flat round size="sm" color="primary" icon="tune" @click="openDefaultEditor(props.row)">
						<q-tooltip>Edit Default Kompetensi</q-tooltip>
					</q-btn>
					<q-btn flat round size="sm" color="primary" icon="edit" @click="openEditDialog(props.row)">
						<q-tooltip>Edit Nama</q-tooltip>
					</q-btn>
					<q-btn flat round size="sm" color="negative" icon="delete" @click="confirmDelete(props.row)">
						<q-tooltip>Hapus</q-tooltip>
					</q-btn>
				</q-td>
			</template>
		</q-table>

		<!-- Dialog Create / Edit -->
		<q-dialog v-model="formDialog" persistent>
			<q-card style="min-width: 400px;">
				<q-card-section>
					<div class="text-h6">{{ editId ? 'Edit Kelompok' : 'Tambah Kelompok' }}</div>
				</q-card-section>

				<q-card-section class="q-pt-none">
					<q-input
						v-model="formNama"
						label="Nama Kelompok Jabatan"
						outlined
						dense
						autofocus
						:rules="[val => !!val || 'Nama wajib diisi']"
					/>
				</q-card-section>

				<q-card-actions align="right">
					<q-btn flat label="Batal" v-close-popup />
					<q-btn color="primary" label="Simpan" :loading="saving" unelevated @click="saveKelompok" />
				</q-card-actions>
			</q-card>
		</q-dialog>

		<!-- Default Kompetensi Editor Dialog -->
		<DefaultKompetensiEditor
			v-if="selectedKelompok"
			v-model="editorOpen"
			:kelompok="selectedKelompok"
			@saved="fetchData"
		/>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { KelompokJabatanDTO } from '@hcdp/contract'
import DefaultKompetensiEditor from '@/components/admin/DefaultKompetensiEditor.vue'

const $q = useQuasar()
const loading = ref(false)
const saving = ref(false)
const kelompokList = ref<KelompokJabatanDTO[]>([])

const formDialog = ref(false)
const editId = ref<string | null>(null)
const formNama = ref('')

const editorOpen = ref(false)
const selectedKelompok = ref<KelompokJabatanDTO | null>(null)

const columns = [
	{ name: 'nama', label: 'Nama Kelompok', field: 'nama', align: 'left' as const, sortable: true },
	{ name: 'jumlahJabatan', label: 'Jumlah Jabatan', field: 'jumlahJabatan', align: 'left' as const, sortable: true },
	{ name: 'defaults', label: 'Default Kompetensi', field: 'defaults', align: 'left' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

async function fetchData() {
	loading.value = true
	try {
		const res = await api.kelompokJabatan.list()
		kelompokList.value = res.items
	} catch (e) {
		console.error('Failed to fetch kelompok list', e)
	} finally {
		loading.value = false
	}
}

function openCreateDialog() {
	editId.value = null
	formNama.value = ''
	formDialog.value = true
}

function openEditDialog(row: KelompokJabatanDTO) {
	editId.value = row.id
	formNama.value = row.nama
	formDialog.value = true
}

function openDefaultEditor(row: KelompokJabatanDTO) {
	selectedKelompok.value = row
	editorOpen.value = true
}

async function saveKelompok() {
	if (!formNama.value.trim()) return

	saving.value = true
	try {
		if (editId.value) {
			await api.kelompokJabatan.update(editId.value, { nama: formNama.value.trim() })
			$q.notify({ type: 'positive', message: 'Kelompok berhasil diupdate' })
		} else {
			await api.kelompokJabatan.create({ nama: formNama.value.trim() })
			$q.notify({ type: 'positive', message: 'Kelompok berhasil dibuat' })
		}
		formDialog.value = false
		fetchData()
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menyimpan kelompok' })
	} finally {
		saving.value = false
	}
}

function confirmDelete(row: KelompokJabatanDTO) {
	$q.dialog({
		title: 'Konfirmasi Hapus',
		message: `Hapus kelompok "${row.nama}"?`,
		cancel: true,
		persistent: true
	}).onOk(async () => {
		try {
			await api.kelompokJabatan.delete(row.id)
			$q.notify({ type: 'positive', message: 'Kelompok berhasil dihapus' })
			fetchData()
		} catch (err) {
			$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menghapus kelompok' })
		}
	})
}

onMounted(fetchData)
</script>
