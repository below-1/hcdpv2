<template>
	<q-dialog :model-value="modelValue" @update:model-value="val => $emit('update:modelValue', val)" persistent>
		<q-card style="width: 700px; max-width: 90vw;" class="q-pa-md">
			<q-card-section class="row items-center justify-between q-pb-none">
				<div class="text-h6">Edit Data ASN</div>
				<q-btn icon="close" flat round dense v-close-popup />
			</q-card-section>

			<q-card-section class="q-pt-md">
				<q-form @submit="save" class="q-gutter-y-md">
					<div class="row q-col-gutter-sm">
						<div class="col-12 col-sm-6">
							<q-input v-model="form.nama" label="Nama Lengkap *" outlined dense :rules="[val => !!val.trim() || 'Nama wajib diisi']" />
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
							<q-input v-model="form.pangkat" label="Pangkat" outlined dense />
						</div>
						<div class="col-12 col-sm-6">
							<q-input v-model="form.golonganRuang" label="Golongan Ruang" outlined dense />
						</div>

						<div class="col-12 col-sm-6">
							<q-input v-model="form.jenisJabatan" label="Jenis Jabatan" outlined dense />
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

						<div class="col-12">
							<q-input v-model="form.pengalamanJabatan" label="Pengalaman Jabatan" outlined dense type="textarea" rows="2" />
						</div>
					</div>

					<div class="row justify-end q-gutter-x-sm q-mt-md">
						<q-btn flat label="Batal" v-close-popup />
						<q-btn color="primary" label="Simpan Perubahan" type="submit" :loading="saving" unelevated />
					</div>
				</q-form>
			</q-card-section>
		</q-card>
	</q-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { AsnDTO, JabatanDTO, AsnUpdateDTO } from '@hcdp/contract'

const props = defineProps<{
	modelValue: boolean
	asn: AsnDTO | null
	jabatanList: JabatanDTO[]
}>()

const emit = defineEmits<{
	(e: 'update:modelValue', value: boolean): void
	(e: 'updated'): void
}>()

const $q = useQuasar()
const saving = ref(false)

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
	predikatKinerja: ''
})

watch(() => props.asn, (newAsn) => {
	if (newAsn) {
		form.nama = newAsn.nama || ''
		form.jabatanId = newAsn.jabatanId || null
		form.pangkat = newAsn.pangkat || ''
		form.golonganRuang = newAsn.golonganRuang || ''
		form.jenisJabatan = newAsn.jenisJabatan || ''
		form.unitOrganisasi = newAsn.unitOrganisasi || ''
		form.pendidikanTerakhir = newAsn.pendidikanTerakhir || ''
		form.bidangKeilmuan = newAsn.bidangKeilmuan || ''
		form.pengalamanJabatan = newAsn.pengalamanJabatan || ''
		form.kategoriNilaiSKP = newAsn.kategoriNilaiSKP || null
		form.predikatKinerja = newAsn.predikatKinerja || ''
	}
}, { immediate: true })

async function save() {
	if (!props.asn || !form.nama.trim()) return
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
			predikatKinerja: form.predikatKinerja.trim() || null
		}
		await api.asn.update(props.asn.id, payload)
		$q.notify({ type: 'positive', message: 'Data ASN berhasil diperbarui' })
		emit('updated')
		emit('update:modelValue', false)
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal memperbarui data ASN' })
	} finally {
		saving.value = false
	}
}
</script>
