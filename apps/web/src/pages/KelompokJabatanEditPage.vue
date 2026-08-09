<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Gagal memuat data kelompok jabatan.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>
		<template v-else-if="kelompok">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" to="/kelompok" class="q-mr-sm" />
					<div>
						<div class="text-h5">Edit Kelompok Jabatan</div>
						<div class="text-caption text-grey-8">{{ kelompok.nama }}</div>
					</div>
				</div>
			</div>

			<q-form @submit="saveAll" class="q-gutter-y-md">
				<!-- Card 1: Nama Kelompok -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-subtitle1 text-weight-bold q-mb-md">Informasi Kelompok Jabatan</div>
						<q-input
							v-model="nama"
							label="Nama Kelompok Jabatan *"
							outlined
							dense
							:rules="[val => !!val.trim() || 'Nama wajib diisi']"
						/>
					</q-card-section>
				</q-card>

				<!-- Card 2: Default Kompetensi -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-subtitle1 text-weight-bold q-mb-xs">Default Standar Kompetensi</div>
						<div class="text-caption text-grey-7 q-mb-md">
							Tentukan daftar standar kompetensi manajerial dan 360° default untuk kelompok jabatan ini.
						</div>

						<KategoriSection
							title="Kompetensi Manajerial"
							:items="manajerialItems"
							:master-kompetensi="manajerialKompetensi"
							@add="addRow('manajerial')"
							@remove="removeRow('manajerial', $event)"
						/>

						<KategoriSection
							title="Kompetensi 360"
							:items="tigaEnamNolItems"
							:master-kompetensi="tigaEnamNolKompetensi"
							@add="addRow('360')"
							@remove="removeRow('360', $event)"
						/>
					</q-card-section>
				</q-card>

				<!-- Action Buttons -->
				<div class="row justify-end q-gutter-x-sm">
					<q-btn flat label="Batal" to="/kelompok" />
					<q-btn color="primary" label="Simpan Perubahan" type="submit" :loading="saving" unelevated />
				</div>
			</q-form>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { KelompokJabatanDTO, KelompokKompetensiDefault, KompetensiDTO } from '@hcdp/contract'
import KategoriSection from '@/components/admin/KategoriSection.vue'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const id = computed(() => route.params.id as string)

const loading = ref(true)
const saving = ref(false)
const error = ref(false)
const kelompok = ref<KelompokJabatanDTO | null>(null)
const nama = ref('')
const availableKompetensi = ref<KompetensiDTO[]>([])
const items = ref<KelompokKompetensiDefault[]>([])

const manajerialKompetensi = computed(() => availableKompetensi.value.filter(k => k.kategori === 'manajerial'))
const tigaEnamNolKompetensi = computed(() => availableKompetensi.value.filter(k => k.kategori === '360'))

const manajerialItems = computed(() => items.value.filter(i => i.kategori === 'manajerial'))
const tigaEnamNolItems = computed(() => items.value.filter(i => i.kategori === '360'))

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		const [listRes, komRes] = await Promise.all([
			api.kelompokJabatan.list(),
			api.kompetensi.list()
		])
		availableKompetensi.value = komRes.items
		const match = listRes.items.find(k => k.id === id.value)
		if (match) {
			kelompok.value = match
			nama.value = match.nama
			items.value = match.defaultKompetensi ? JSON.parse(JSON.stringify(match.defaultKompetensi)) : []
		} else {
			error.value = true
		}
	} catch (e) {
		console.error('Failed to load kelompok data', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

function addRow(kategori: 'manajerial' | '360') {
	items.value.push({
		kompetensiId: '',
		kategori,
		nilaiStandard: 3.0
	})
}

function removeRow(kategori: 'manajerial' | '360', index: number) {
	const catItems = items.value.filter(i => i.kategori === kategori)
	const target = catItems[index]
	if (target) {
		const idx = items.value.indexOf(target)
		if (idx !== -1) items.value.splice(idx, 1)
	}
}

async function saveAll() {
	if (!nama.value.trim()) return

	if (items.value.length === 0) {
		$q.notify({ type: 'warning', message: 'Minimal 1 kompetensi default harus diisi' })
		return
	}

	for (const item of items.value) {
		if (!item.kompetensiId || !item.kategori || item.nilaiStandard < 1 || item.nilaiStandard > 5) {
			$q.notify({ type: 'negative', message: 'Pastikan semua kolom kompetensi terisi dengan benar' })
			return
		}
	}

	saving.value = true
	try {
		await Promise.all([
			api.kelompokJabatan.update(id.value, { nama: nama.value.trim() }),
			api.kelompokJabatan.setDefaultKompetensi(id.value, items.value)
		])
		$q.notify({ type: 'positive', message: 'Kelompok jabatan berhasil diperbarui' })
		router.push('/kelompok')
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal memperbarui kelompok' })
	} finally {
		saving.value = false
	}
}

onMounted(fetchData)
</script>
