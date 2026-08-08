<template>
	<div>
		<q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator>
			<q-tab name="profil" label="Profil & Urusan" />
			<q-tab name="bidang" label="Kompetensi Bidang" />
			<q-tab name="diklat" label="Diklat Kompetensi" />
			<q-tab name="syarat" label="Syarat Jabatan" />
			<q-tab name="manajerial" label="Manajerial" />
			<q-tab name="tigaEnamNol" label="360" />
		</q-tabs>

		<q-separator />

		<q-tab-panels v-model="tab" animated class="q-mt-md bg-transparent">
			<!-- 1. Profil -->
			<q-tab-panel name="profil" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<div class="q-gutter-y-md">
						<q-input
							v-model="model.ikhtisar"
							type="textarea"
							label="Ikhtisar Jabatan"
							outlined
							rows="3"
							placeholder="Ringkasan tugas dan fungsi utama..."
						/>
						<q-input
							v-model="model.urusanPemerintah"
							label="Urusan Pemerintahan"
							outlined
							dense
							placeholder="mis. Pendidikan, Kesehatan, Keuangan..."
						/>
					</div>
				</q-card>
			</q-tab-panel>

			<!-- 2. Bidang -->
			<q-tab-panel name="bidang" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<div class="row justify-between items-center q-mb-md flex-wrap gap-sm">
						<div>
							<div class="text-subtitle1 text-weight-bold">Daftar Kompetensi Bidang</div>
							<div class="text-caption text-grey-8">
								Semua master kompetensi bidang ditampilkan. Aktifkan item yang berlaku untuk standar ini dan tentukan Standar Nilai.
							</div>
						</div>
						<div class="row items-center q-gutter-x-sm">
							<q-chip dense color="primary" text-color="dark" class="text-weight-bold">
								{{ activeBidangCount }} / {{ bidangOptions.length }} Aktif
							</q-chip>
							<q-btn flat dense color="primary" label="Pilih Semua" @click="enableAllBidang" />
							<q-btn flat dense color="negative" label="Nonaktifkan Semua" @click="disableAllBidang" />
						</div>
					</div>

					<q-input
						v-if="bidangOptions.length > 5"
						v-model="searchBidangQuery"
						placeholder="Cari kompetensi bidang..."
						outlined
						dense
						clearable
						class="q-mb-md"
					>
						<template #prepend>
							<q-icon name="search" />
						</template>
					</q-input>

					<div v-if="bidangOptions.length === 0" class="text-caption text-grey-7 text-center q-pa-md">
						Belum ada master kompetensi bidang tersedia.
					</div>

					<div v-else class="q-gutter-y-sm">
						<q-card
							v-for="b in filteredBidangOptions"
							:key="b.id"
							flat
							bordered
							class="q-pa-sm transition-generic"
							:class="isBidangActive(b.id) ? 'bg-card' : 'bg-card-muted opacity-80'"
						>
							<div class="row items-center justify-between q-col-gutter-sm">
								<!-- Toggle + Info -->
								<div class="col-12 col-md-5 row items-center no-wrap">
									<q-toggle
										:model-value="isBidangActive(b.id)"
										color="primary"
										@update:model-value="val => toggleBidang(b.id, val)"
									/>
									<div class="q-ml-xs overflow-hidden">
										<div
											class="text-weight-medium text-body2 cursor-pointer"
											:class="isBidangActive(b.id) ? 'text-foreground text-weight-bold' : 'text-grey-7'"
											@click="toggleBidang(b.id, !isBidangActive(b.id))"
										>
											{{ b.nama }}
										</div>
										<div v-if="b.kode !== undefined && b.kode !== null" class="text-caption text-grey-7 ellipsis">
											<span class="text-weight-medium q-mr-xs">Kode: {{ b.kode }}</span>
										</div>
									</div>
								</div>

								<!-- Standar Nilai Toggle Selector -->
								<div class="col-12 col-md-7 row items-center justify-end q-gutter-x-sm">
									<div class="text-caption text-grey-8 text-weight-medium q-mr-xs">
										Standar Nilai:
									</div>
									<q-btn-toggle
										:model-value="getBidangLevel(b.id)"
										:disable="!isBidangActive(b.id)"
										toggle-color="primary"
										toggle-text-color="dark"
										color="grey-4"
										text-color="grey-9"
										padding="4px 14px"
										unelevated
										no-caps
										size="sm"
										:options="[
											{ label: 'KURANG', value: 'KURANG' },
											{ label: 'CUKUP', value: 'CUKUP' },
											{ label: 'BAIK', value: 'BAIK' },
											{ label: 'BAIK SEKALI', value: 'BAIK SEKALI' }
										]"
										@update:model-value="val => updateBidangLevel(b.id, val)"
									/>
								</div>
							</div>
						</q-card>
					</div>
				</q-card>
			</q-tab-panel>

			<!-- 3. Diklat -->
			<q-tab-panel name="diklat" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<div class="row justify-between items-center q-mb-md">
						<div class="text-subtitle1">Daftar Diklat Kompetensi</div>
						<q-btn color="primary" icon="add" label="Tambah Diklat" dense unelevated @click="addDiklat" />
					</div>

					<div v-if="!model.diklats || model.diklats.length === 0" class="text-caption text-grey-7 text-center q-pa-md">
						Belum ada diklat. Klik "Tambah Diklat".
					</div>

					<div v-else class="q-gutter-y-md">
						<q-card v-for="(item, idx) in model.diklats" :key="idx" flat bordered class="bg-card-muted q-pa-sm">
							<div class="row q-col-gutter-sm items-center q-mb-sm">
								<div class="col-12 col-sm-3">
									<q-select
										v-model="item.jenis"
										:options="['teknis', 'manajerial', 'fungsional']"
										label="Jenis Diklat"
										outlined
										dense
									/>
								</div>
								<div class="col-12 col-sm-3">
									<q-select
										v-model="item.modeKonten"
										:options="['daftar', 'deskripsi']"
										label="Mode Konten"
										outlined
										dense
									/>
								</div>
								<div class="col-12 col-sm-4">
									<q-select
										v-model="item.kepentingan"
										:options="['Penting', 'Mutlak']"
										label="Tingkat Kepentingan"
										outlined
										dense
									/>
								</div>
								<div class="col-12 col-sm-2 text-right">
									<q-btn flat color="negative" icon="delete" label="Hapus" dense @click="removeDiklat(idx)" />
								</div>
							</div>

							<!-- Content depending on modeKonten -->
							<div v-if="item.modeKonten === 'daftar'">
								<q-select
									v-model="item.daftar"
									use-input
									use-chips
									multiple
									hide-dropdown-icon
									new-value-mode="add-unique"
									label="Daftar Nama Diklat (Ketik dan Tekan Enter)"
									outlined
									dense
								/>
							</div>
							<div v-else>
								<q-input
									v-model="item.deskripsi"
									type="textarea"
									rows="2"
									label="Deskripsi Diklat"
									outlined
									dense
								/>
							</div>
						</q-card>
					</div>
				</q-card>
			</q-tab-panel>

			<!-- 4. Syarat -->
			<q-tab-panel name="syarat" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<div class="q-mb-md">
						<div class="text-subtitle1 text-weight-bold">Syarat Jabatan</div>
						<div class="text-caption text-grey-8">
							Tentukan nilai atau standar minimal untuk setiap kriteria syarat jabatan.
						</div>
					</div>

					<div class="q-gutter-y-sm">
						<q-card
							v-for="(item, idx) in model.syarats"
							:key="idx"
							flat
							bordered
							class="bg-card q-pa-sm"
						>
							<div class="row items-center q-col-gutter-md">
								<div class="col-12 col-md-4">
									<div class="text-weight-bold text-body2 text-foreground">
										{{ getSyaratLabel(item.item) }}
									</div>
								</div>
								<div class="col-12 col-md-8">
									<q-select
										v-if="item.item === 'pangkat'"
										v-model="item.nilai"
										:options="pangkatOptions"
										label="Pangkat / Golongan (minimal)"
										outlined
										dense
										clearable
										emit-value
										map-options
									/>
									<q-select
										v-else-if="item.item === 'jenjangPendidikan'"
										v-model="item.nilai"
										:options="jenjangOptions"
										label="Jenjang Pendidikan (minimal)"
										outlined
										dense
										clearable
										emit-value
										map-options
									/>
									<q-select
										v-else-if="item.item === 'predikatSKP'"
										v-model="item.nilai"
										:options="skpOptions"
										label="Predikat SKP (minimal)"
										outlined
										dense
										clearable
										emit-value
										map-options
									/>
									<q-input
										v-else
										v-model="item.nilai"
										label="Nilai / Standar Syarat"
										outlined
										dense
										:placeholder="getSyaratPlaceholder(item.item)"
									/>
								</div>
							</div>
						</q-card>
					</div>
				</q-card>
			</q-tab-panel>

			<!-- 5. Manajerial -->
			<q-tab-panel name="manajerial" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<KategoriDefaultList
						title="Default Kelompok & Override Jabatan — Manajerial"
						:defs="manajerialDefs"
						:get-kompetensi-nama="getKompetensiNama"
						:has-override="hasOverride"
						:get-override-value="getOverrideValue"
						:toggle-override="toggleOverride"
						:update-override-value="updateOverrideValue"
						:clear-all-overrides="clearManajerialOverrides"
					/>
				</q-card>
			</q-tab-panel>

			<!-- 6. 360 -->
			<q-tab-panel name="tigaEnamNol" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<KategoriDefaultList
						title="Default Kelompok & Override Jabatan — 360"
						:defs="tigaEnamNolDefs"
						:get-kompetensi-nama="getKompetensiNama"
						:has-override="hasOverride"
						:get-override-value="getOverrideValue"
						:toggle-override="toggleOverride"
						:update-override-value="updateOverrideValue"
						:clear-all-overrides="clearTigaEnamNolOverrides"
					/>
				</q-card>
			</q-tab-panel>
		</q-tab-panels>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { KelompokJabatanDTO, KompetensiDTO, StandarUpdate } from '@hcdp/contract'
import { JENJANG_PENDIDIKAN_ORDER, KATEGORI_NILAI_SKP_ORDER, PANGKAT_GOLONGAN_ORDER } from '@hcdp/domain'
import KategoriDefaultList from './KategoriDefaultList.vue'

const props = defineProps<{
	kelompok: KelompokJabatanDTO | null
	masterKompetensi: KompetensiDTO[]
}>()

const model = defineModel<StandarUpdate>({ required: true })
const tab = ref('profil')

const searchBidangQuery = ref('')

const bidangOptions = computed(() => props.masterKompetensi.filter(k => k.kategori === 'bidang'))

const filteredBidangOptions = computed(() => {
	if (!searchBidangQuery.value.trim()) return bidangOptions.value
	const q = searchBidangQuery.value.toLowerCase()
	return bidangOptions.value.filter(k =>
		k.nama.toLowerCase().includes(q) ||
		(k.kode !== undefined && k.kode !== null && String(k.kode).includes(q))
	)
})

const activeBidangCount = computed(() => {
	if (!model.value.bidangs) return 0
	return bidangOptions.value.filter(b => isBidangActive(b.id)).length
})

const manajerialDefs = computed(() => (props.kelompok?.defaultKompetensi ?? []).filter(d => d.kategori === 'manajerial'))
const tigaEnamNolDefs = computed(() => (props.kelompok?.defaultKompetensi ?? []).filter(d => d.kategori === '360'))

function getKompetensiNama(id: string) {
	return props.masterKompetensi.find(k => k.id === id)?.nama || id
}

const pangkatOptions = PANGKAT_GOLONGAN_ORDER.map((p) => ({ label: `${p.nama} (${p.golongan})`, value: p.nama }))
const jenjangOptions = JENJANG_PENDIDIKAN_ORDER.map((j) => ({ label: `${j.kode} — ${j.label}`, value: j.kode }))
const skpOptions = KATEGORI_NILAI_SKP_ORDER.map((s) => ({ label: s, value: s }))

function getSyaratLabel(item: string) {
	const map: Record<string, string> = {
		pengalaman: 'Pengalaman Jabatan',
		pangkat: 'Pangkat / Golongan',
		jenjangPendidikan: 'Jenjang Pendidikan',
		bidangIlmu: 'Bidang Ilmu',
		predikatSKP: 'Predikat SKP'
	}
	return map[item] || item
}

function getSyaratPlaceholder(item: string): string {
	const map: Record<string, string> = {
		pengalaman: 'mis. Minimum 3 tahun di bidang kepegawaian',
		pangkat: 'mis. Penata Muda (III/a)',
		jenjangPendidikan: 'mis. S1 / D4',
		bidangIlmu: 'mis. Manajemen / Ekonomi / Ilmu Komputer',
		predikatSKP: 'mis. Baik (min. 2 tahun terakhir)'
	}
	return map[item] || 'Standar nilai syarat...'
}

// Helper methods for Bidangs
function isBidangActive(kompetensiId: string): boolean {
	return model.value.bidangs?.some(b => b.kompetensiId === kompetensiId) ?? false
}

function getBidangLevel(kompetensiId: string): 'KURANG' | 'CUKUP' | 'BAIK' | 'BAIK SEKALI' {
	const found = model.value.bidangs?.find(b => b.kompetensiId === kompetensiId)
	return found?.levelWajib ?? 'BAIK'
}

function toggleBidang(kompetensiId: string, active: boolean) {
	if (!model.value.bidangs) model.value.bidangs = []
	if (active) {
		if (!isBidangActive(kompetensiId)) {
			model.value.bidangs.push({
				kompetensiId,
				levelWajib: 'BAIK'
			})
		}
	} else {
		model.value.bidangs = model.value.bidangs.filter(b => b.kompetensiId !== kompetensiId)
	}
}

function updateBidangLevel(kompetensiId: string, level: 'KURANG' | 'CUKUP' | 'BAIK' | 'BAIK SEKALI') {
	if (!model.value.bidangs) model.value.bidangs = []
	const found = model.value.bidangs.find(b => b.kompetensiId === kompetensiId)
	if (found) {
		found.levelWajib = level
	} else {
		model.value.bidangs.push({
			kompetensiId,
			levelWajib: level
		})
	}
}

function enableAllBidang() {
	if (!model.value.bidangs) model.value.bidangs = []
	for (const b of bidangOptions.value) {
		if (!isBidangActive(b.id)) {
			model.value.bidangs.push({
				kompetensiId: b.id,
				levelWajib: 'BAIK'
			})
		}
	}
}

function disableAllBidang() {
	if (!model.value.bidangs) return
	const bidangIds = new Set(bidangOptions.value.map(b => b.id))
	model.value.bidangs = model.value.bidangs.filter(b => !bidangIds.has(b.kompetensiId))
}

// Helper methods for Diklats
function addDiklat() {
	if (!model.value.diklats) model.value.diklats = []
	model.value.diklats.push({
		jenis: 'teknis',
		modeKonten: 'daftar',
		daftar: [],
		deskripsi: '',
		kepentingan: 'Penting'
	})
}
function removeDiklat(index: number) {
	model.value.diklats?.splice(index, 1)
}

// Helper methods for Overrides
function hasOverride(kompetensiId: string) {
	return model.value.overrides?.some(o => o.kompetensiId === kompetensiId) ?? false
}

function getOverrideValue(kompetensiId: string) {
	const found = model.value.overrides?.find(o => o.kompetensiId === kompetensiId)
	return found ? found.nilaiStandard : 3.0
}

function toggleOverride(def: { kompetensiId: string; kategori: 'manajerial' | '360'; nilaiStandard: number }, active: boolean) {
	if (!model.value.overrides) model.value.overrides = []
	if (active) {
		if (!hasOverride(def.kompetensiId)) {
			model.value.overrides.push({
				kompetensiId: def.kompetensiId,
				kategori: def.kategori,
				nilaiStandard: def.nilaiStandard
			})
		}
	} else {
		model.value.overrides = model.value.overrides.filter(o => o.kompetensiId !== def.kompetensiId)
	}
}

function updateOverrideValue(def: { kompetensiId: string; kategori: 'manajerial' | '360' }, val: number) {
	if (!model.value.overrides) return
	const found = model.value.overrides.find(o => o.kompetensiId === def.kompetensiId)
	if (found) {
		found.nilaiStandard = val
	}
}

function clearManajerialOverrides() {
	if (!model.value.overrides) return
	const manajerialIds = new Set(manajerialDefs.value.map(d => d.kompetensiId))
	model.value.overrides = model.value.overrides.filter(o => !manajerialIds.has(o.kompetensiId))
}

function clearTigaEnamNolOverrides() {
	if (!model.value.overrides) return
	const tigaEnamNolIds = new Set(tigaEnamNolDefs.value.map(d => d.kompetensiId))
	model.value.overrides = model.value.overrides.filter(o => !tigaEnamNolIds.has(o.kompetensiId))
}
</script>
