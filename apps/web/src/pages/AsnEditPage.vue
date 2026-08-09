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
		<template v-else-if="asn">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" :to="`/asn/${asnId}`" class="q-mr-sm" />
					<div>
						<div class="text-h5">Edit Data ASN</div>
						<div class="text-caption text-grey-8">NIP: {{ asn.nip }} — {{ asn.nama }}</div>
					</div>
				</div>
			</div>

			<q-form @submit="save" class="q-gutter-y-md">
				<!-- Card 1: Data Utama ASN -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-subtitle1 text-weight-bold q-mb-md">Informasi Kepegawaian</div>
						<div class="row q-col-gutter-md">
							<div class="col-12 col-sm-6">
								<q-input v-model="form.nama" label="Nama Lengkap *" outlined dense :rules="[val => !!val.trim() || 'Nama wajib diisi']" />
							</div>
							<div class="col-12 col-sm-6">
								<q-input :model-value="asn.nip" label="NIP (Tidak dapat diubah)" outlined dense readonly bg-color="grey-2" />
							</div>

							<div class="col-12 col-sm-6">
								<q-select
									v-model="form.jabatanId"
									:options="jabatanList"
									option-value="id"
									option-label="nama"
									label="Jabatan"
									outlined
									dense
									emit-value
									map-options
									clearable
								/>
							</div>
							<div class="col-12 col-sm-6">
								<q-input v-model="form.jenisJabatan" label="Jenis Jabatan" outlined dense />
							</div>

							<div class="col-12 col-sm-6">
								<q-input v-model="form.pangkat" label="Pangkat" outlined dense />
							</div>
							<div class="col-12 col-sm-6">
								<q-input v-model="form.golonganRuang" label="Golongan Ruang" outlined dense />
							</div>

							<div class="col-12 col-sm-6">
								<q-input v-model="form.unitOrganisasi" label="Unit Organisasi" outlined dense />
							</div>
							<div class="col-12 col-sm-6">
								<q-input v-model="form.pendidikanTerakhir" label="Pendidikan Terakhir" outlined dense />
							</div>

							<div class="col-12 col-sm-6">
								<q-input v-model="form.bidangKeilmuan" label="Bidang Keilmuan" outlined dense />
							</div>
							<div class="col-12 col-sm-6">
								<q-select
									v-model="form.kategoriNilaiSKP"
									:options="['Sangat Baik', 'Baik', 'Butuh Perbaikan', 'Kurang', 'Sangat Kurang']"
									label="Kategori Nilai SKP"
									outlined
									dense
									clearable
								/>
							</div>

							<div class="col-12 col-sm-6">
								<q-input v-model="form.predikatKinerja" label="Predikat Kinerja" outlined dense />
							</div>
							<div class="col-12 col-sm-6">
								<q-input v-model="form.pengalamanJabatan" label="Pengalaman Jabatan" outlined dense type="textarea" rows="2" />
							</div>
						</div>
					</q-card-section>
				</q-card>

				<!-- Card 2: Live Diklat Data -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-subtitle1 text-weight-bold q-mb-xs">Riwayat Diklat Live</div>
						<div class="text-caption text-grey-7 q-mb-md">
							Data diklat ini merupakan record live ASN. Saat ASN ditugaskan ke dalam Sesi Penilaian, snapshot diklat akan dibekukan untuk penugasan tersebut.
						</div>

						<div class="q-gutter-y-md">
							<div>
								<div class="text-subtitle2 text-grey-8 q-mb-xs">Diklat Teknis</div>
								<q-select
									v-model="form.diklatTeknis"
									use-input
									use-chips
									multiple
									hide-dropdown-icon
									new-value-mode="add-unique"
									outlined
									dense
									placeholder="Ketik nama diklat teknis lalu tekan Enter..."
									hint="Tekan Enter setelah mengetik nama diklat untuk menambahkan ke daftar"
								/>
							</div>

							<div>
								<div class="text-subtitle2 text-grey-8 q-mb-xs">Diklat Manajerial</div>
								<q-select
									v-model="form.diklatManajerial"
									use-input
									use-chips
									multiple
									hide-dropdown-icon
									new-value-mode="add-unique"
									outlined
									dense
									placeholder="Ketik nama diklat manajerial lalu tekan Enter..."
									hint="Tekan Enter setelah mengetik nama diklat untuk menambahkan ke daftar"
								/>
							</div>

							<div>
								<div class="text-subtitle2 text-grey-8 q-mb-xs">Diklat Fungsional</div>
								<q-select
									v-model="form.diklatFungsional"
									use-input
									use-chips
									multiple
									hide-dropdown-icon
									new-value-mode="add-unique"
									outlined
									dense
									placeholder="Ketik nama diklat fungsional lalu tekan Enter..."
									hint="Tekan Enter setelah mengetik nama diklat untuk menambahkan ke daftar"
								/>
							</div>
						</div>
					</q-card-section>
				</q-card>

				<!-- Action Buttons -->
				<div class="row justify-end q-gutter-x-sm">
					<q-btn flat label="Batal" :to="`/asn/${asnId}`" />
					<q-btn color="primary" label="Simpan Perubahan" type="submit" :loading="saving" unelevated />
				</div>
			</q-form>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api, ApiError } from '@/api/client'
import type { AsnDTO, JabatanDTO, AsnUpdateDTO } from '@hcdp/contract'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const asnId = computed(() => route.params.id as string)

const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const asn = ref<AsnDTO | null>(null)
const jabatanList = ref<JabatanDTO[]>([])

const form = reactive<{
	nama: string
	jabatanId: string | null
	pangkat: string
	golonganRuang: string
	jenisJabatan: string
	unitOrganisasi: string
	pendidikanTerakhir: string
	bidangKeilmuan: string
	pengalamanJabatan: string
	kategoriNilaiSKP: AsnUpdateDTO['kategoriNilaiSKP']
	predikatKinerja: string
	diklatTeknis: string[]
	diklatManajerial: string[]
	diklatFungsional: string[]
}>({
	nama: '',
	jabatanId: null,
	pangkat: '',
	golonganRuang: '',
	jenisJabatan: '',
	unitOrganisasi: '',
	pendidikanTerakhir: '',
	bidangKeilmuan: '',
	pengalamanJabatan: '',
	kategoriNilaiSKP: null,
	predikatKinerja: '',
	diklatTeknis: [],
	diklatManajerial: [],
	diklatFungsional: []
})

async function fetchData() {
	loading.value = true
	error.value = null
	try {
		const [detailRes, jabRes] = await Promise.all([
			api.asn.detail(asnId.value),
			api.jabatan.list()
		])
		asn.value = detailRes.asn
		jabatanList.value = jabRes.items

		form.nama = detailRes.asn.nama || ''
		form.jabatanId = detailRes.asn.jabatanId || null
		form.pangkat = detailRes.asn.pangkat || ''
		form.golonganRuang = detailRes.asn.golonganRuang || ''
		form.jenisJabatan = detailRes.asn.jenisJabatan || ''
		form.unitOrganisasi = detailRes.asn.unitOrganisasi || ''
		form.pendidikanTerakhir = detailRes.asn.pendidikanTerakhir || ''
		form.bidangKeilmuan = detailRes.asn.bidangKeilmuan || ''
		form.pengalamanJabatan = detailRes.asn.pengalamanJabatan || ''
		form.kategoriNilaiSKP = detailRes.asn.kategoriNilaiSKP || null
		form.predikatKinerja = detailRes.asn.predikatKinerja || ''
		form.diklatTeknis = [...(detailRes.asn.diklatTeknis || [])]
		form.diklatManajerial = [...(detailRes.asn.diklatManajerial || [])]
		form.diklatFungsional = [...(detailRes.asn.diklatFungsional || [])]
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

async function save() {
	if (!asn.value || !form.nama.trim()) return
	saving.value = true
	try {
		const payload: AsnUpdateDTO = {
			nama: form.nama.trim(),
			jabatanId: form.jabatanId || null,
			pangkat: form.pangkat.trim() || null,
			golonganRuang: form.golonganRuang.trim() || null,
			jenisJabatan: form.jenisJabatan.trim() || null,
			unitOrganisasi: form.unitOrganisasi.trim() || null,
			pendidikanTerakhir: form.pendidikanTerakhir.trim() || null,
			bidangKeilmuan: form.bidangKeilmuan.trim() || null,
			pengalamanJabatan: form.pengalamanJabatan.trim() || null,
			kategoriNilaiSKP: form.kategoriNilaiSKP,
			predikatKinerja: form.predikatKinerja.trim() || null,
			diklatTeknis: form.diklatTeknis,
			diklatManajerial: form.diklatManajerial,
			diklatFungsional: form.diklatFungsional
		}
		await api.asn.update(asnId.value, payload)
		$q.notify({ type: 'positive', message: 'Data ASN berhasil diperbarui' })
		router.push(`/asn/${asnId.value}`)
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal memperbarui data ASN' })
	} finally {
		saving.value = false
	}
}

onMounted(fetchData)
</script>
