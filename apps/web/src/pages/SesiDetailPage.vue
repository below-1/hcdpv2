<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Terjadi kesalahan saat memuat detail Sesi.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>
		<template v-else-if="sesi">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" to="/sesi" class="q-mr-sm" />
					<div>
						<div class="text-h5 row items-center">
							<span>{{ sesi.nama }}</span>
							<q-badge :color="getStatusColor(sesi.status)" class="q-ml-sm">
								{{ getStatusLabel(sesi.status) }}
							</q-badge>
						</div>
						<div class="text-caption text-grey-8">Periode: {{ sesi.periode || '-' }}</div>
					</div>
				</div>

				<div class="row q-gutter-x-sm items-center">
					<template v-if="role === 'admin'">
						<q-btn
							v-if="sesi.status === 'draft'"
							color="positive"
							icon="play_arrow"
							label="Aktifkan Sesi"
							unelevated
							@click="changeStatus('aktif')"
						/>
						<q-btn
							v-if="sesi.status === 'aktif'"
							color="grey-7"
							icon="pause"
							label="Kembalikan ke Draft"
							outline
							@click="changeStatus('draft')"
						/>
						<q-btn
							v-if="sesi.status === 'menunggu_finalisasi'"
							color="warning"
							text-color="dark"
							icon="gavel"
							label="Finalisasi Sesi"
							:to="`/sesi/${sesi.id}/finalisasi`"
							unelevated
						/>
						<q-btn
							flat
							color="primary"
							icon="table_chart"
							label="Rekap Nilai"
							:to="`/sesi/${sesi.id}/rekap`"
						/>
						<q-btn
							flat
							color="purple-4"
							icon="upload_file"
							label="Import Potensi"
							@click="showImportPotensiModal = true"
						/>
						<q-btn
							flat
							color="purple-4"
							icon="download"
							label="Export Potensi"
							:href="api.sesi.exportPotensiUrl(sesi.id)"
							target="_blank"
						/>
					</template>
					<template v-else-if="role === 'penilai'">
						<q-btn
							color="primary"
							icon="edit_note"
							label="Daftar Penilaian Saya"
							:to="`/sesi/${sesi.id}/nilai`"
							unelevated
						/>
					</template>
				</div>
			</div>

			<!-- Banner Penilai -->
			<q-banner v-if="role === 'penilai'" class="bg-blue-1 text-primary q-mb-md rounded-borders">
				<template #avatar>
					<q-icon name="rate_review" color="primary" />
				</template>
				<div class="text-weight-bold">Daftar Penugasan Menilai ASN</div>
				<div class="text-caption">Anda memiliki penugasan penilaian di sesi ini. Gunakan tombol 'Menilai' pada tabel atau buka Halaman Penilaian.</div>
				<template #action>
					<q-btn flat color="primary" label="Buka Halaman Penilaian" :to="`/sesi/${sesi.id}/nilai`" />
				</template>
			</q-banner>

			<!-- Tabs -->
			<q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator>
				<q-tab name="penugasan" label="Daftar Penugasan" />
				<q-tab name="ringkasan" label="Ringkasan Hasil" />
			</q-tabs>

			<q-separator />

			<q-tab-panels v-model="tab" animated class="q-mt-md bg-transparent">
				<!-- Penugasan Tab -->
				<q-tab-panel name="penugasan" class="q-pa-none">
					<div class="q-gutter-y-md">
						<AssignForm v-if="role === 'admin' && sesi.status !== 'selesai'" :sesi-id="sesi.id" @assigned="fetchData" />

						<q-table
							:rows="penugasanList"
							:columns="penugasanColumns"
							row-key="id"
							flat
							bordered
							:pagination="{ rowsPerPage: 10 }"
						>
							<template v-slot:body-cell-status="props">
								<q-td :props="props">
									<q-badge :color="props.row.status === 'disubmit' ? 'positive' : 'warning'">
										{{ props.row.status === 'disubmit' ? 'Disubmit' : 'Belum' }}
									</q-badge>
								</q-td>
							</template>

							<template v-slot:body-cell-progres="props">
								<q-td :props="props" class="q-gutter-x-xs">
									<q-badge :color="props.row.progres.bidang ? 'positive' : 'grey-4'" text-color="dark">Bidang</q-badge>
									<q-badge :color="props.row.progres.manajerial ? 'positive' : 'grey-4'" text-color="dark">Manajerial</q-badge>
									<q-badge :color="props.row.progres['360'] ? 'positive' : 'grey-4'" text-color="dark">360</q-badge>
									<q-badge :color="props.row.progres.diklat ? 'positive' : 'grey-4'" text-color="dark">Diklat</q-badge>
									<q-badge :color="props.row.progres.syarat ? 'positive' : 'grey-4'" text-color="dark">Syarat</q-badge>
									<q-badge :color="props.row.progres.potensi ? 'positive' : 'grey-4'" text-color="dark">Potensi</q-badge>
								</q-td>
							</template>

							<template v-slot:body-cell-actions="props">
								<q-td :props="props" class="q-gutter-x-xs">
									<template v-if="role === 'admin'">
										<q-btn
											flat
											round
											size="sm"
											color="primary"
											icon="edit"
											:disabled="props.row.status === 'disubmit'"
											@click="openChangePenilaiDialog(props.row)"
										>
											<q-tooltip v-if="props.row.status !== 'disubmit'">Ganti Penilai</q-tooltip>
											<q-tooltip v-else>Tidak dapat diubah (Sudah disubmit)</q-tooltip>
										</q-btn>
										<q-btn
											flat
											round
											size="sm"
											color="negative"
											icon="delete"
											:disabled="props.row.status === 'disubmit'"
											@click="confirmDeletePenugasan(props.row)"
										>
											<q-tooltip v-if="props.row.status !== 'disubmit'">Hapus Penugasan</q-tooltip>
											<q-tooltip v-else>Tidak dapat dihapus (Sudah disubmit)</q-tooltip>
										</q-btn>
									</template>
									<template v-else-if="role === 'penilai'">
										<q-btn
											color="primary"
											size="sm"
											icon="edit"
											label="Menilai"
											:to="`/sesi/${sesi.id}/nilai/${props.row.id}`"
											unelevated
										/>
									</template>
								</q-td>
							</template>
						</q-table>
					</div>
				</q-tab-panel>

				<!-- Ringkasan Tab -->
				<q-tab-panel name="ringkasan" class="q-pa-none">
					<div v-if="penugasanList.length === 0" class="text-center text-grey-7 q-pa-xl">
						Belum ada penugasan pada sesi ini.
					</div>
					<div v-else class="q-gutter-y-md">
						<ResultSummary
							v-for="item in penugasanList"
							:key="item.id"
							:asn-nama="item.asn.nama"
							:penilai-nama="item.penilai.nama"
							:status="item.status"
						/>
					</div>
				</q-tab-panel>
			</q-tab-panels>

			<!-- Dialog Change Penilai -->
			<q-dialog v-model="changePenilaiDialog" persistent>
				<q-card style="min-width: 400px;">
					<q-card-section>
						<div class="text-h6">Ganti Penilai</div>
					</q-card-section>

					<q-card-section class="q-pt-none">
						<q-select
							v-model="newPenilaiId"
							:options="penilaiOptions"
							option-value="id"
							option-label="nama"
							label="Pilih Penilai Baru"
							outlined
							dense
							emit-value
							map-options
						/>
					</q-card-section>

					<q-card-actions align="right">
						<q-btn flat label="Tutup" v-close-popup />
						<q-btn
							color="primary"
							text-color="dark"
							label="Proses Import"
							:loading="importingPotensi"
							:disable="!importFile"
							@click="doImportPotensi"
						/>
					</q-card-actions>
				</q-card>
			</q-dialog>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import { useRoleStore } from '@/stores/role'
import type { SesiDTO, PenugasanListItem, PenggunaDTO } from '@hcdp/contract'
import AssignForm from '@/components/admin/AssignForm.vue'
import ResultSummary from '@/components/admin/ResultSummary.vue'

const route = useRoute()
const $q = useQuasar()
const roleStore = useRoleStore()
const role = computed(() => roleStore.role)

const loading = ref(true)
const error = ref(false)

const sesi = ref<SesiDTO | null>(null)
const penugasanList = ref<PenugasanListItem[]>([])
const tab = ref('penugasan')

const changePenilaiDialog = ref(false)
const selectedPenugasan = ref<PenugasanListItem | null>(null)
const newPenilaiId = ref<string | null>(null)
const penilaiOptions = ref<PenggunaDTO[]>([])
const updatingPenilai = ref(false)

const penugasanColumns = [
	{ name: 'asn', label: 'Nama ASN', field: (row: PenugasanListItem) => row.asn.nama, align: 'left' as const, sortable: true },
	{ name: 'penilai', label: 'Penilai', field: (row: PenugasanListItem) => row.penilai.nama, align: 'left' as const },
	{ name: 'status', label: 'Status', field: 'status', align: 'center' as const },
	{ name: 'progres', label: 'Progres Dimensi', field: 'progres', align: 'center' as const },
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
	error.value = false
	try {
		const id = route.params.id as string
		const res = await api.sesi.detail(id)
		sesi.value = res.sesi
		penugasanList.value = res.penugasan
	} catch (e) {
		console.error('Failed to load Sesi detail', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

async function changeStatus(newStatus: 'draft' | 'aktif') {
	if (!sesi.value) return
	try {
		await api.sesi.update(sesi.value.id, { status: newStatus })
		$q.notify({ type: 'positive', message: `Status sesi diubah menjadi ${newStatus}` })
		fetchData()
	} catch (err: any) {
		$q.notify({ type: 'negative', message: err.message || 'Gagal mengubah status' })
	}
}

async function openChangePenilaiDialog(row: PenugasanListItem) {
	selectedPenugasan.value = row
	newPenilaiId.value = row.penilai.id
	try {
		const res = await api.pengguna.list({ role: 'penilai' })
		penilaiOptions.value = res.items
		changePenilaiDialog.value = true
	} catch (e) {
		console.error('Failed to load penilai options', e)
	}
}

async function saveChangePenilai() {
	if (!selectedPenugasan.value || !newPenilaiId.value) return

	updatingPenilai.value = true
	try {
		await api.penugasan.update(selectedPenugasan.value.id, { penilaiId: newPenilaiId.value })
		$q.notify({ type: 'positive', message: 'Penilai berhasil diperbarui' })
		changePenilaiDialog.value = false
		fetchData()
	} catch (err: any) {
		$q.notify({ type: 'negative', message: err.message || 'Gagal memperbarui penilai' })
	} finally {
		updatingPenilai.value = false
	}
}

function confirmDeletePenugasan(row: PenugasanListItem) {
	$q.dialog({
		title: 'Konfirmasi Hapus Penugasan',
		message: `Hapus penugasan penilaian untuk ASN "${row.asn.nama}"?`,
		cancel: true,
		persistent: true
	}).onOk(async () => {
		try {
			await api.penugasan.delete(row.id)
			$q.notify({ type: 'positive', message: 'Penugasan berhasil dihapus' })
			fetchData()
		} catch (err: any) {
			$q.notify({ type: 'negative', message: err.message || 'Gagal menghapus penugasan' })
		}
	})
}

const showImportPotensiModal = ref(false)
const importFile = ref<File | null>(null)
const importingPotensi = ref(false)
const importResult = ref<{ importedCount: number; errors: string[] } | null>(null)

async function doImportPotensi() {
	if (!importFile.value || !sesi.value) return
	importingPotensi.value = true
	importResult.value = null
	try {
		const text = await importFile.value.text()
		const res = await api.sesi.importPotensi(sesi.value.id, text)
		importResult.value = res
		$q.notify({ type: 'positive', message: `Berhasil mengimpor ${res.importedCount} data potensi` })
		fetchData()
	} catch (err: any) {
		$q.notify({ type: 'negative', message: err.message || 'Gagal mengimpor file CSV' })
	} finally {
		importingPotensi.value = false
	}
}

onMounted(fetchData)
</script>
