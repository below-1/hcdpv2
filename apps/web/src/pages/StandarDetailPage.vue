<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>
		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Terjadi kesalahan saat memuat Standar Kompetensi.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>
		<template v-else-if="standar">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" to="/standar" class="q-mr-sm" />
					<div>
						<div class="text-h5 row items-center">
							<span>{{ jabatanNama }} — Versi {{ standar.versi }}</span>
							<q-badge :color="standar.aktif ? 'positive' : 'grey'" class="q-ml-sm">
								{{ standar.aktif ? 'Aktif' : 'Draft / Non-Aktif' }}
							</q-badge>
						</div>
						<div class="text-caption text-grey-8">Dibuat pada {{ new Date(standar.createdAt).toLocaleDateString('id-ID') }}</div>
					</div>
				</div>

				<div class="row q-gutter-x-sm" v-if="!standar.aktif">
					<q-btn color="positive" icon="check_circle" label="Aktifkan Standar" unelevated :loading="activating" @click="confirmActivate" />
					<q-btn color="primary" icon="edit" label="Edit Standar" :to="`/standar/${standar.id}/edit`" outline />
				</div>
			</div>

			<div class="q-gutter-y-md">
				<!-- Section 1: Profil / Ikhtisar -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">1. Ikhtisar & Urusan Pemerintahan</div>
						<div class="row q-col-gutter-md">
							<div class="col-12 col-md-6">
								<div class="text-caption text-grey-8">Ikhtisar Jabatan</div>
								<div class="text-body1">{{ standar.ikhtisar || '-' }}</div>
							</div>
							<div class="col-12 col-md-6">
								<div class="text-caption text-grey-8">Urusan Pemerintahan</div>
								<div class="text-body1">{{ standar.urusanPemerintah || '-' }}</div>
							</div>
						</div>
					</q-card-section>
				</q-card>

				<!-- Section 2: Kompetensi Bidang -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">2. Standar Kompetensi Bidang</div>
						<div v-if="standar.bidangs.length === 0" class="text-caption text-grey-7">Belum ada kompetensi bidang yang diatur.</div>
						<q-table
							v-else
							:rows="standar.bidangs"
							:columns="bidangColumns"
							row-key="id"
							flat
							bordered
							hide-bottom
						/>
					</q-card-section>
				</q-card>

				<!-- Section 3: Diklat Kompetensi -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">3. Standar Diklat Kompetensi</div>
						<div v-if="standar.diklats.length === 0" class="text-caption text-grey-7">Belum ada diklat yang diatur.</div>
						<q-table
							v-else
							:rows="standar.diklats"
							:columns="diklatColumns"
							row-key="id"
							flat
							bordered
							hide-bottom
						>
							<template v-slot:body-cell-konten="props">
								<q-td :props="props">
									<div v-if="props.row.modeKonten === 'daftar'">
										<q-chip v-for="(item, idx) in props.row.daftar" :key="idx" dense size="sm" color="blue-1" text-color="primary">
											{{ item }}
										</q-chip>
									</div>
									<div v-else>{{ props.row.deskripsi || '-' }}</div>
								</q-td>
							</template>
						</q-table>
					</q-card-section>
				</q-card>

				<!-- Section 4: Syarat Jabatan -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">4. Syarat Jabatan</div>
						<div v-if="standar.syarats.length === 0" class="text-caption text-grey-7">Belum ada syarat jabatan yang diatur.</div>
						<q-table
							v-else
							:rows="standar.syarats"
							:columns="syaratColumns"
							row-key="id"
							flat
							bordered
							hide-bottom
						/>
					</q-card-section>
				</q-card>

				<!-- Section 5: Kompetensi Manajerial -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">5. Kompetensi Manajerial</div>

						<div v-if="effectiveManajerial.length === 0" class="text-caption text-grey-7">Belum ada kompetensi manajerial.</div>
						<q-table
							v-else
							:rows="effectiveManajerial"
							:columns="manajerialColumns"
							row-key="kompetensiId"
							flat
							bordered
							hide-bottom
						>
							<template v-slot:body-cell-source="props">
								<q-td :props="props">
									<q-badge :color="props.row.isOverride ? 'purple' : 'teal'">
										{{ props.row.isOverride ? 'Override Jabatan' : 'Default Kelompok' }}
									</q-badge>
								</q-td>
							</template>
						</q-table>
					</q-card-section>
				</q-card>

				<!-- Section 6: Kompetensi 360 -->
				<q-card flat bordered>
					<q-card-section>
						<div class="text-h6 q-mb-sm">6. Kompetensi 360</div>

						<div v-if="effective360.length === 0" class="text-caption text-grey-7">Belum ada kompetensi 360.</div>
						<q-table
							v-else
							:rows="effective360"
							:columns="manajerialColumns"
							row-key="kompetensiId"
							flat
							bordered
							hide-bottom
						>
							<template v-slot:body-cell-source="props">
								<q-td :props="props">
									<q-badge :color="props.row.isOverride ? 'purple' : 'teal'">
										{{ props.row.isOverride ? 'Override Jabatan' : 'Default Kelompok' }}
									</q-badge>
								</q-td>
							</template>
						</q-table>
					</q-card-section>
				</q-card>
			</div>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { StandarDTO, StandarKompetensiDTO, JabatanDTO, KelompokJabatanDTO, KompetensiDTO } from '@hcdp/contract'

const route = useRoute()
const $q = useQuasar()

	const loading = ref(true)
	const error = ref(false)
	const activating = ref(false)

const standar = ref<StandarDTO | null>(null)
const jabatan = ref<JabatanDTO | null>(null)
const kelompok = ref<KelompokJabatanDTO | null>(null)
const masterKompetensi = ref<KompetensiDTO[]>([])

const jabatanNama = computed(() => jabatan.value?.nama || 'Jabatan')

const bidangColumns = [
	{ name: 'nama', label: 'Kompetensi', field: (row: StandarKompetensiDTO) => getKompetensiNama(row.kompetensiId), align: 'left' as const },
	{ name: 'level', label: 'Level Wajib', field: 'levelWajib', align: 'left' as const }
]

const diklatColumns = [
	{ name: 'jenis', label: 'Jenis Diklat', field: 'jenis', align: 'left' as const },
	{ name: 'konten', label: 'Konten / Syarat Diklat', field: 'konten', align: 'left' as const },
	{ name: 'kepentingan', label: 'Tingkat Kepentingan', field: 'kepentingan', align: 'left' as const }
]

const syaratColumns = [
	{ name: 'item', label: 'Item Syarat', field: 'item', align: 'left' as const },
	{ name: 'nilai', label: 'Nilai Standar', field: 'nilai', align: 'left' as const },
	{ name: 'kepentingan', label: 'Tingkat Kepentingan', field: 'kepentingan', align: 'left' as const }
]

const manajerialColumns = [
	{ name: 'nama', label: 'Kompetensi', field: (row: { kompetensiId: string; kategori: string; nilaiStandard: number; isOverride: boolean }) => getKompetensiNama(row.kompetensiId), align: 'left' as const },
	{ name: 'kategori', label: 'Kategori', field: 'kategori', align: 'left' as const },
	{ name: 'nilaiStandard', label: 'Nilai Standar', field: 'nilaiStandard', align: 'left' as const },
	{ name: 'source', label: 'Sumber', field: 'source', align: 'center' as const }
]

function getKompetensiNama(id: string) {
	return masterKompetensi.value.find(k => k.id === id)?.nama || id
}

const effectiveByKategori = computed(() => {
	if (!standar.value) return new Map<string, Array<{ kompetensiId: string; kategori: string; nilaiStandard: number; isOverride: boolean }>>()

	const defaults = kelompok.value?.defaultKompetensi || []
	const overrides = standar.value.overrides || []

	const map = new Map<string, Map<string, { kompetensiId: string; kategori: string; nilaiStandard: number; isOverride: boolean }>>()

	function getFor(kategori: string) {
		let byId = map.get(kategori)
		if (!byId) {
			byId = new Map()
			map.set(kategori, byId)
		}
		return byId
	}

	// Apply defaults
	for (const d of defaults) {
		getFor(d.kategori).set(d.kompetensiId, {
			kompetensiId: d.kompetensiId,
			kategori: d.kategori,
			nilaiStandard: d.nilaiStandard,
			isOverride: false
		})
	}

	// Apply overrides
	for (const o of overrides) {
		getFor(o.kategori).set(o.kompetensiId, {
			kompetensiId: o.kompetensiId,
			kategori: o.kategori,
			nilaiStandard: o.nilaiStandard,
			isOverride: true
		})
	}

	return new Map(Array.from(map.entries(), ([k, v]) => [k, Array.from(v.values())]))
})

const effectiveManajerial = computed(() => effectiveByKategori.value.get('manajerial') ?? [])
const effective360 = computed(() => effectiveByKategori.value.get('360') ?? [])

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		const id = route.params.id as string
		const [standarRes, komRes] = await Promise.all([
			api.standar.detail(id),
			api.kompetensi.list()
		])
		standar.value = standarRes
		masterKompetensi.value = komRes.items

		if (standarRes.jabatanId) {
			const jabRes = await api.jabatan.detail(standarRes.jabatanId)
			jabatan.value = jabRes
			if (jabRes.kelompokJabatanId) {
				kelompok.value = await api.kelompokJabatan.detail(jabRes.kelompokJabatanId)
			}
		}
	} catch (e) {
		console.error('Failed to load standar detail', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

function confirmActivate() {
	if (!standar.value) return
	$q.dialog({
		title: 'Konfirmasi Aktivasi',
		message: `Aktifkan Standar Versi ${standar.value.versi} untuk jabatan "${jabatanNama.value}"? Versi standar aktif lainnya akan dinonaktifkan.`,
		cancel: true,
		persistent: true
	}).onOk(async () => {
		activating.value = true
		try {
			await api.standar.activate(standar.value!.id)
			$q.notify({ type: 'positive', message: 'Standar berhasil diaktifkan' })
			fetchData()
		} catch (err) {
			$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal mengaktifkan standar' })
		} finally {
			activating.value = false
		}
	})
}

onMounted(fetchData)
</script>
