<template>
	<q-page class="q-pa-md">
		<div class="row items-center q-mb-md">
			<q-btn flat round icon="arrow_back" to="/jabatan" class="q-mr-sm" />
			<div class="text-h5">Review Jabatan Auto-Created</div>
		</div>

		<q-banner class="bg-stone-900 text-primary q-mb-md" rounded>
			Daftar jabatan di bawah ini dibuat secara otomatis dari proses impor data ASN. Silakan tinjau kelompok jabatan dan konfirmasi data.
		</q-banner>

		<q-table
			:rows="autoList"
			:columns="columns"
			row-key="id"
			flat
			bordered
			:loading="loading"
			:pagination="{ rowsPerPage: 15 }"
		>
			<template v-slot:body-cell-kelompok="props">
				<q-td :props="props">
					<q-select
						v-model="props.row.kelompokJabatanId"
						:options="kelompokOptions"
						option-value="id"
						option-label="nama"
						dense
						outlined
						emit-value
						map-options
						clearable
						placeholder="Pilih Kelompok"
						style="min-width: 200px;"
						:disable="savingId !== null"
						@update:model-value="(val) => updateKelompok(props.row.id, val)"
					/>
				</q-td>
			</template>

			<template v-slot:body-cell-actions="props">
				<q-td :props="props" class="q-gutter-x-xs">
					<q-btn color="positive" size="sm" label="Konfirmasi" icon="check" unelevated :loading="savingId === props.row.id" :disabled="savingId !== null" @click="confirmJabatan(props.row)" />
				</q-td>
			</template>
		</q-table>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { JabatanDTO, KelompokJabatanDTO } from '@hcdp/contract'

const $q = useQuasar()
const loading = ref(false)
const savingId = ref<string | null>(null)
const autoList = ref<JabatanDTO[]>([])
const kelompokOptions = ref<KelompokJabatanDTO[]>([])

const columns = [
	{ name: 'kode', label: 'Kode', field: 'kode', align: 'left' as const, sortable: true },
	{ name: 'nama', label: 'Nama Jabatan', field: 'nama', align: 'left' as const, sortable: true },
	{ name: 'kelompok', label: 'Kelompok Jabatan', field: 'kelompokJabatanId', align: 'left' as const },
	{ name: 'actions', label: 'Aksi', field: 'actions', align: 'center' as const }
]

async function fetchData() {
	loading.value = true
	try {
		const [autoRes, kelRes] = await Promise.all([
			api.jabatan.auto(),
			api.kelompokJabatan.list()
		])
		autoList.value = autoRes.items
		kelompokOptions.value = kelRes.items
	} catch (e) {
		console.error('Failed to load auto-created jabatan', e)
	} finally {
		loading.value = false
	}
}

async function updateKelompok(id: string, kelompokId: string | null) {
	if (savingId.value !== null) return
	savingId.value = id
	try {
		await api.jabatan.update(id, { kelompokJabatanId: kelompokId })
		$q.notify({ type: 'positive', message: 'Kelompok jabatan diperbarui' })
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal merubah kelompok' })
	} finally {
		savingId.value = null
	}
}

async function confirmJabatan(row: JabatanDTO) {
	if (savingId.value !== null) return
	savingId.value = row.id
	try {
		await api.jabatan.update(row.id, { nama: row.nama })
		$q.notify({ type: 'positive', message: `Jabatan "${row.nama}" telah dikonfirmasi` })
		fetchData()
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal mengonfirmasi jabatan' })
	} finally {
		savingId.value = null
	}
}

onMounted(fetchData)
</script>
