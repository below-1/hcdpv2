<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>

		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Gagal memuat profil saya. Silakan coba lagi.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>

		<template v-else-if="asnDetail">
			<!-- Header Card -->
			<q-card flat bordered class="q-mb-md bg-grey-1">
				<q-card-section class="row items-center justify-between">
					<div>
						<div class="text-h5 text-weight-bold">{{ asnDetail.asn.nama }}</div>
						<div class="text-caption text-grey-8">NIP: {{ asnDetail.asn.nip }}</div>
					</div>
					<q-chip color="primary" text-color="white" icon="badge">
						{{ getJabatanNama(asnDetail.asn.jabatanId) }}
					</q-chip>
				</q-card-section>
			</q-card>

			<!-- Tabs -->
			<q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator>
				<q-tab name="profil" label="Profil Datadiri" />
				<q-tab name="riwayat" label="Riwayat Jabatan" />
				<q-tab name="hasil" label="Hasil Penilaian" />
			</q-tabs>

			<q-separator />

			<q-tab-panels v-model="tab" animated class="q-mt-md bg-transparent">
				<!-- Tab 1: Profil -->
				<q-tab-panel name="profil" class="q-pa-none">
					<div class="row q-col-gutter-md">
						<div class="col-12 col-md-6">
							<q-card flat bordered class="full-height">
								<q-card-section>
									<div class="text-subtitle1 text-weight-bold q-mb-md">Informasi Kepegawaian</div>
									<div class="q-gutter-y-xs text-body2">
										<div><strong>Pangkat / Golongan:</strong> {{ asnDetail.asn.pangkat || '-' }} ({{ asnDetail.asn.golonganRuang || '-' }})</div>
										<div><strong>Jenis Jabatan:</strong> {{ asnDetail.asn.jenisJabatan || '-' }}</div>
										<div><strong>Unit Organisasi:</strong> {{ asnDetail.asn.unitOrganisasi || '-' }}</div>
										<div><strong>Pengalaman Jabatan:</strong> {{ asnDetail.asn.pengalamanJabatan || '-' }}</div>
										<div><strong>Kategori SKP:</strong> {{ asnDetail.asn.kategoriNilaiSKP || '-' }}</div>
										<div><strong>Predikat Kinerja:</strong> {{ asnDetail.asn.predikatKinerja || '-' }}</div>
									</div>
								</q-card-section>
							</q-card>
						</div>

						<div class="col-12 col-md-6">
							<q-card flat bordered class="full-height">
								<q-card-section>
									<div class="text-subtitle1 text-weight-bold q-mb-md">Pendidikan & Diklat</div>
									<div class="q-gutter-y-xs text-body2">
										<div><strong>Pendidikan Terakhir:</strong> {{ asnDetail.asn.pendidikanTerakhir || '-' }}</div>
										<div><strong>Bidang Keilmuan:</strong> {{ asnDetail.asn.bidangKeilmuan || '-' }}</div>
										<q-separator class="q-my-sm" />
										<div class="text-subtitle2 q-mt-xs">Diklat Teknis:</div>
										<div v-if="asnDetail.asn.diklatTeknis.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in asnDetail.asn.diklatTeknis" :key="i" dense size="sm" color="blue-1" text-color="primary">{{ d }}</q-chip>

										<div class="text-subtitle2 q-mt-xs">Diklat Manajerial:</div>
										<div v-if="asnDetail.asn.diklatManajerial.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in asnDetail.asn.diklatManajerial" :key="i" dense size="sm" color="teal-1" text-color="teal-9">{{ d }}</q-chip>

										<div class="text-subtitle2 q-mt-xs">Diklat Fungsional:</div>
										<div v-if="asnDetail.asn.diklatFungsional.length === 0" class="text-caption text-grey-6">Tidak ada</div>
										<q-chip v-for="(d, i) in asnDetail.asn.diklatFungsional" :key="i" dense size="sm" color="purple-1" text-color="purple-9">{{ d }}</q-chip>
									</div>
								</q-card-section>
							</q-card>
						</div>
					</div>
				</q-tab-panel>

				<!-- Tab 2: Riwayat -->
				<q-tab-panel name="riwayat" class="q-pa-none">
					<q-card flat bordered>
						<q-card-section>
							<div class="text-subtitle1 text-weight-bold q-mb-md">Riwayat Jabatan</div>
							<div v-if="asnDetail.riwayat.length === 0" class="text-caption text-grey-6">Belum ada riwayat jabatan.</div>
							<q-list v-else separator bordered>
								<q-item v-for="r in asnDetail.riwayat" :key="r.id">
									<q-item-section>
										<q-item-label class="text-weight-bold">{{ getJabatanNama(r.jabatanId) }}</q-item-label>
										<q-item-label caption>TMT: {{ new Date(r.tglBerlaku).toLocaleDateString('id-ID') }}</q-item-label>
									</q-item-section>
								</q-item>
							</q-list>
						</q-card-section>
					</q-card>
				</q-tab-panel>

				<!-- Tab 3: Hasil Penilaian -->
				<q-tab-panel name="hasil" class="q-pa-none">
					<div v-if="asnDetail.hasil.length === 0" class="text-center text-grey-7 q-pa-xl border-dashed">
						<q-icon name="assessment" size="4rem" color="grey-5" class="q-mb-md" />
						<div class="text-h6 text-grey-8">Belum Ada Hasil Penilaian</div>
						<div class="text-caption">Hasil penilaian akan muncul di sini setelah sesi penilaian difinalisasi.</div>
					</div>
					<div v-else class="q-gutter-y-md">
						<ResultCard v-for="item in asnDetail.hasil" :key="item.sesiId" :hasil="item" />
					</div>
				</q-tab-panel>
			</q-tab-panels>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/api/client'
import type { AsnDetailResponse, JabatanDTO } from '@hcdp/contract'
import ResultCard from '@/components/asn/ResultCard.vue'

const loading = ref(true)
const error = ref(false)

const asnDetail = ref<AsnDetailResponse | null>(null)
const jabatanList = ref<JabatanDTO[]>([])
const tab = ref('profil')

function getJabatanNama(id: string | null) {
	if (!id) return '-'
	return jabatanList.value.find(j => j.id === id)?.nama || id
}

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		const me = await api.pengguna.me()
		const [detailRes, jabRes] = await Promise.all([
			api.asn.detail(me.id),
			api.jabatan.list()
		])
		asnDetail.value = detailRes
		jabatanList.value = jabRes.items
	} catch (e) {
		console.error('Failed to load profile', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
