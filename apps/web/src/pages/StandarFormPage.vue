<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>

		<div v-else-if="activeError" class="text-center q-pa-xl">
			<q-icon name="lock" size="4rem" color="warning" />
			<div class="text-h5 q-mt-md text-grey-8">Standar Aktif Tidak Dapat Diedit</div>
			<div class="text-caption text-grey-6 q-mb-md">Versi standar yang sudah aktif bersifat read-only. Buat versi baru untuk melakukan perubahan.</div>
			<q-btn color="primary" label="Kembali ke Detail Standar" :to="`/standar/${route.params.id}`" unelevated />
		</div>

		<template v-else>
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" @click="$router.back()" class="q-mr-sm" />
					<div>
						<div class="text-h5">{{ isEdit ? `Edit Standar — Versi ${standarDraft?.versi || ''}` : 'Buat Standar Kompetensi Baru' }}</div>
						<div class="text-caption text-grey-8" v-if="selectedJabatan">Jabatan: {{ selectedJabatan.nama }}</div>
					</div>
				</div>

				<div class="row q-gutter-x-sm">
					<q-btn color="primary" icon="save" label="Simpan Draft" :loading="saving" unelevated @click="saveDraft" />
					<q-btn color="positive" icon="check_circle" label="Aktifkan Standar" :loading="saving" unelevated @click="saveAndActivate" />
				</div>
			</div>

			<!-- Form Header Options (Jabatan Picker & copyFromActive for New) -->
			<q-card flat bordered class="q-mb-md" v-if="!isEdit">
				<q-card-section class="row q-col-gutter-md items-center">
					<div class="col-12 col-md-6">
						<q-select
							v-model="selectedJabatanId"
							:options="jabatanOptions"
							option-value="id"
							option-label="nama"
							label="Pilih Jabatan *"
							outlined
							dense
							emit-value
							map-options
							@update:model-value="onJabatanChange"
						/>
					</div>
					<div class="col-12 col-md-6">
						<q-checkbox v-model="copyFromActive" label="Salin dari versi aktif yang ada (jika ada)" />
					</div>
				</q-card-section>
			</q-card>

			<!-- Block Form Component -->
			<StandarBlockForm
				v-model="formModel"
				:kelompok="kelompok"
				:master-kompetensi="masterKompetensi"
			/>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { JabatanDTO, KelompokJabatanDTO, KompetensiDTO, StandarDTO, StandarUpdate } from '@hcdp/contract'
import StandarBlockForm from '@/components/admin/StandarBlockForm.vue'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const loading = ref(true)
const saving = ref(false)
const activeError = ref(false)

const isEdit = computed(() => !!route.params.id)
const createdDraftId = ref<string | null>(null)
const standarDraft = ref<StandarDTO | null>(null)

const jabatanOptions = ref<JabatanDTO[]>([])
const selectedJabatanId = ref<string | null>(null)
const copyFromActive = ref(true)

const kelompok = ref<KelompokJabatanDTO | null>(null)
const masterKompetensi = ref<KompetensiDTO[]>([])

const selectedJabatan = computed(() => {
	return jabatanOptions.value.find(j => j.id === selectedJabatanId.value) || null
})

function defaultFormModel(): StandarUpdate {
	return {
		ikhtisar: '',
		urusanPemerintah: '',
		bidangs: [],
		diklats: [],
		syarats: [
			{ item: 'pengalaman', nilai: '', kepentingan: 'Penting' },
			{ item: 'pangkat', nilai: '', kepentingan: 'Penting' },
			{ item: 'jenjangPendidikan', nilai: '', kepentingan: 'Penting' },
			{ item: 'bidangIlmu', nilai: '', kepentingan: 'Penting' },
			{ item: 'predikatSKP', nilai: 'Baik', kepentingan: 'Penting' }
		],
		overrides: []
	}
}

const formModel = ref<StandarUpdate>(defaultFormModel())

async function loadMasterData() {
	loading.value = true
	try {
		const [jabRes, komRes] = await Promise.all([
			api.jabatan.list(),
			api.kompetensi.list()
		])
		jabatanOptions.value = jabRes.items
		masterKompetensi.value = komRes.items

		if (isEdit.value) {
			const id = route.params.id as string
			const std = await api.standar.detail(id)
			if (std.aktif) {
				activeError.value = true
				return
			}
			standarDraft.value = std
			selectedJabatanId.value = std.jabatanId
			populateFromStandarDTO(std)
			await fetchKelompok(std.jabatanId)
		} else {
			const queryJabatanId = route.query.jabatanId as string | undefined
			if (queryJabatanId) {
				selectedJabatanId.value = queryJabatanId
				await fetchKelompok(queryJabatanId)
			}
		}
	} catch (e) {
		console.error('Failed to load form data', e)
	} finally {
		loading.value = false
	}
}

function populateFromStandarDTO(std: StandarDTO) {
	formModel.value = {
		ikhtisar: std.ikhtisar || '',
		urusanPemerintah: std.urusanPemerintah || '',
		bidangs: std.bidangs.map(b => ({ kompetensiId: b.kompetensiId, levelWajib: b.levelWajib })),
		diklats: std.diklats.map(d => ({
			jenis: d.jenis,
			modeKonten: d.modeKonten,
			daftar: d.daftar,
			deskripsi: d.deskripsi || '',
			kepentingan: d.kepentingan
		})),
		syarats: std.syarats.length > 0
			? std.syarats.map(s => ({ item: s.item, nilai: s.nilai, kepentingan: s.kepentingan }))
			: defaultFormModel().syarats,
		overrides: std.overrides.map(o => ({ kompetensiId: o.kompetensiId, kategori: o.kategori, nilaiStandard: o.nilaiStandard }))
	}
}

async function fetchKelompok(jabatanId: string) {
	const jab = jabatanOptions.value.find(j => j.id === jabatanId)
	if (jab?.kelompokJabatanId) {
		try {
			kelompok.value = await api.kelompokJabatan.detail(jab.kelompokJabatanId)
		} catch {
			kelompok.value = null
		}
	} else {
		kelompok.value = null
	}
}

async function onJabatanChange(jabatanId: string) {
	if (jabatanId) {
		await fetchKelompok(jabatanId)
	}
}

async function ensureDraftCreated(): Promise<string> {
	if (isEdit.value) {
		return route.params.id as string
	}
	if (createdDraftId.value) {
		return createdDraftId.value
	}
	if (!selectedJabatanId.value) {
		throw new Error('Jabatan wajib dipilih terlebih dahulu')
	}

	const created = await api.standar.create({
		jabatanId: selectedJabatanId.value,
		copyFromActive: copyFromActive.value
	})
	createdDraftId.value = created.id
	standarDraft.value = created
	return created.id
}

async function saveDraft() {
	if (!selectedJabatanId.value && !isEdit.value) {
		$q.notify({ type: 'warning', message: 'Pilih jabatan terlebih dahulu' })
		return
	}

	saving.value = true
	try {
		const targetId = await ensureDraftCreated()
		await api.standar.update(targetId, formModel.value)
		$q.notify({ type: 'positive', message: 'Draft standar berhasil disimpan' })
		if (!isEdit.value) {
			router.replace(`/standar/${targetId}/edit`)
		}
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menyimpan draft' })
	} finally {
		saving.value = false
	}
}

async function saveAndActivate() {
	if (!selectedJabatanId.value && !isEdit.value) {
		$q.notify({ type: 'warning', message: 'Pilih jabatan terlebih dahulu' })
		return
	}

	$q.dialog({
		title: 'Konfirmasi Aktivasi',
		message: 'Simpan dan aktifkan standar kompetensi ini? Versi standar aktif sebelumnya untuk jabatan ini akan dinonaktifkan.',
		cancel: true,
		persistent: true
	}).onOk(async () => {
		saving.value = true
		try {
			const targetId = await ensureDraftCreated()
			await api.standar.update(targetId, formModel.value)
			await api.standar.activate(targetId)
			$q.notify({ type: 'positive', message: 'Standar berhasil disimpan dan diaktifkan' })
			router.push(`/standar/${targetId}`)
		} catch (err) {
			$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal mengaktifkan standar' })
		} finally {
			saving.value = false
		}
	})
}

onMounted(loadMasterData)
</script>
