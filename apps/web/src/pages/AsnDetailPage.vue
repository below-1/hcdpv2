<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error === 'NOT_FOUND'" class="text-center q-pa-xl">
			<q-icon name="error_outline" size="4rem" color="grey" />
			<div class="text-h5 q-mt-md text-grey-8">ASN Tidak Ditemukan</div>
			<q-btn color="primary" class="q-mt-md" label="Kembali ke Daftar ASN" to="/asn" unelevated />
		</div>
		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Terjadi kesalahan saat memuat data ASN.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>
		<template v-else-if="data">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" to="/asn" class="q-mr-sm" />
					<div>
						<div class="text-h5">{{ data.asn.nama }}</div>
						<div class="text-caption text-grey-8">NIP: {{ data.asn.nip }}</div>
					</div>
				</div>
				<q-btn v-if="role === 'admin'" color="warning" text-color="dark" icon="edit" label="Edit ASN" :to="`/asn/${data.asn.id}/edit`" unelevated />
			</div>

			<!-- Tabs -->
			<q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator>
				<q-tab name="profil" label="Profil" />
				<q-tab name="riwayat" label="Riwayat Jabatan" />
				<q-tab name="hasil" label="Hasil Penilaian" />
			</q-tabs>

			<q-separator />

			<q-tab-panels v-model="tab" animated class="q-mt-md bg-transparent">
				<!-- Profil Tab -->
				<q-tab-panel name="profil" class="q-pa-none">
					<div class="row q-col-gutter-md">
						<div class="col-12 col-md-6">
							<q-card flat bordered class="full-height">
								<q-card-section>
									<div class="text-subtitle1 text-weight-bold q-mb-md">Informasi Kepegawaian</div>
									<div class="q-gutter-y-xs text-body2">
										<div><strong>NIP:</strong> {{ data.asn.nip }}</div>
										<div><strong>Nama Lengkap:</strong> {{ data.asn.nama }}</div>
										<div><strong>Jabatan Saat Ini:</strong> {{ getJabatanName(data.asn.jabatanId) || '-' }}</div>
										<div><strong>Jenis Jabatan:</strong> {{ data.asn.jenisJabatan || '-' }}</div>
										<div><strong>Pangkat / Golongan:</strong> {{ data.asn.pangkat ? `${data.asn.pangkat} / ${data.asn.golonganRuang || '-'}` : '-' }}</div>
										<div><strong>Unit Kerja:</strong> {{ data.asn.unitOrganisasi || '-' }}</div>
										<div><strong>Kategori Nilai SKP:</strong> {{ data.asn.kategoriNilaiSKP || '-' }}</div>
										<div><strong>Predikat Kinerja:</strong> {{ data.asn.predikatKinerja || '-' }}</div>
										<div><strong>Pengalaman Jabatan:</strong> {{ data.asn.pengalamanJabatan || '-' }}</div>
									</div>
								</q-card-section>
							</q-card>
						</div>

						<div class="col-12 col-md-6">
							<q-card flat bordered class="full-height">
								<q-card-section>
									<div class="text-subtitle1 text-weight-bold q-mb-md">Pendidikan & Diklat Live</div>
									<div class="q-gutter-y-xs text-body2">
										<div><strong>Pendidikan Terakhir:</strong> {{ data.asn.pendidikanTerakhir || '-' }}</div>
										<div><strong>Bidang Keilmuan:</strong> {{ data.asn.bidangKeilmuan || '-' }}</div>
										<q-separator class="q-my-sm" />
										<div class="text-subtitle2 q-mt-xs">Diklat Teknis:</div>
										<div v-if="!data.asn.diklatTeknis || data.asn.diklatTeknis.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in data.asn.diklatTeknis" :key="'t-' + i" dense size="sm" color="blue-1" text-color="primary">{{ d }}</q-chip>

										<div class="text-subtitle2 q-mt-xs">Diklat Manajerial:</div>
										<div v-if="!data.asn.diklatManajerial || data.asn.diklatManajerial.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in data.asn.diklatManajerial" :key="'m-' + i" dense size="sm" color="teal-1" text-color="teal-9">{{ d }}</q-chip>

										<div class="text-subtitle2 q-mt-xs">Diklat Fungsional:</div>
										<div v-if="!data.asn.diklatFungsional || data.asn.diklatFungsional.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in data.asn.diklatFungsional" :key="'f-' + i" dense size="sm" color="purple-1" text-color="purple-9">{{ d }}</q-chip>
									</div>
								</q-card-section>
							</q-card>
						</div>
					</div>
				</q-tab-panel>

				<!-- Riwayat Tab -->
				<q-tab-panel name="riwayat" class="q-pa-none">
					<q-table
						:rows="data.riwayat"
						:columns="riwayatColumns"
						row-key="id"
						flat
						bordered
						:pagination="{ rowsPerPage: 10 }"
					/>
				</q-tab-panel>

				<!-- Tab 3: Hasil -->
				<q-tab-panel name="hasil" class="q-pa-none">
					<div v-if="data.hasil.length === 0" class="text-center text-grey-7 q-pa-xl border-dashed">
						<q-icon name="assessment" size="4rem" color="grey-5" class="q-mb-md" />
						<div class="text-h6 text-grey-8">Belum Ada Hasil Penilaian</div>
						<div class="text-caption">Hasil penilaian akan muncul setelah sesi penilaian difinalisasi oleh Admin.</div>
					</div>
					<div v-else class="q-gutter-y-md">
						<ResultCard v-for="item in data.hasil" :key="item.sesiId" :hasil="item" />
					</div>
				</q-tab-panel>
			</q-tab-panels>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api, ApiError } from '@/api/client'
import { useRoleStore } from '@/stores/role'
import type { AsnDetailResponse, AsnJabatanHistoryDTO, JabatanDTO } from '@hcdp/contract'
import ResultCard from '@/components/asn/ResultCard.vue'

const route = useRoute()
const roleStore = useRoleStore()
const role = computed(() => roleStore.role)

const loading = ref(true)
const error = ref<string | null>(null)
const data = ref<AsnDetailResponse | null>(null)
const tab = ref('profil')
const jabatans = ref<JabatanDTO[]>([])

const riwayatColumns = [
	{ name: 'jabatan', label: 'Jabatan', field: (row: AsnJabatanHistoryDTO) => getJabatanName(row.jabatanId) || row.jabatanId, align: 'left' as const },
	{ name: 'tglBerlaku', label: 'Tanggal Berlaku', field: 'tglBerlaku', align: 'left' as const }
]

function getJabatanName(id: string | null) {
	if (!id) return ''
	return jabatans.value.find(j => j.id === id)?.nama || id
}

async function fetchData() {
	loading.value = true
	error.value = null
	try {
		const [asnRes, jabRes] = await Promise.all([
			api.asn.detail(route.params.id as string),
			api.jabatan.list()
		])
		data.value = asnRes
		jabatans.value = jabRes.items
	} catch (err) {
		if (err instanceof ApiError && err.code === 'NOT_FOUND') {
			error.value = 'NOT_FOUND'
		} else {
			error.value = 'ERROR'
		}
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
