<template>
	<div>
		<q-tabs v-model="tab" dense class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator>
			<q-tab name="profil" label="Profil & Urusan" />
			<q-tab name="bidang" label="Kompetensi Bidang" />
			<q-tab name="diklat" label="Diklat Kompetensi" />
			<q-tab name="syarat" label="Syarat Jabatan" />
			<q-tab name="manajerial" label="Manajerial & 360" />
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
					<div class="row justify-between items-center q-mb-md">
						<div class="text-subtitle1">Daftar Kompetensi Bidang</div>
						<q-btn color="primary" icon="add" label="Tambah Bidang" dense unelevated @click="addBidang" />
					</div>

					<div v-if="!model.bidangs || model.bidangs.length === 0" class="text-caption text-grey-7 text-center q-pa-md">
						Belum ada kompetensi bidang. Klik "Tambah Bidang".
					</div>

					<div v-else class="q-gutter-y-sm">
						<div v-for="(item, idx) in model.bidangs" :key="idx" class="row q-col-gutter-sm items-center">
							<div class="col-12 col-sm-7">
								<q-select
									v-model="item.kompetensiId"
									:options="bidangOptions"
									option-value="id"
									option-label="nama"
									label="Kompetensi Bidang"
									outlined
									dense
									emit-value
									map-options
								/>
							</div>
							<div class="col-12 col-sm-4">
								<q-select
									v-model="item.levelWajib"
									:options="['KURANG', 'CUKUP', 'BAIK', 'BAIK SEKALI']"
									label="Level Wajib"
									outlined
									dense
								/>
							</div>
							<div class="col-12 col-sm-1 text-right">
								<q-btn flat round color="negative" icon="delete" dense @click="removeBidang(idx)" />
							</div>
						</div>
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
						<q-card v-for="(item, idx) in model.diklats" :key="idx" flat bordered class="bg-grey-1 q-pa-sm">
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
					<div class="text-subtitle1 q-mb-md">Syarat Jabatan</div>
					<div class="q-gutter-y-sm">
						<div v-for="(item, idx) in model.syarats" :key="idx" class="row q-col-gutter-sm items-center">
							<div class="col-12 col-sm-3">
								<q-input :model-value="getSyaratLabel(item.item)" label="Item Syarat" outlined dense readonly />
							</div>
							<div class="col-12 col-sm-5">
								<q-input v-model="item.nilai" label="Nilai / Standard Syarat" outlined dense placeholder="mis. S1 Teknik / 3 Tahun" />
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
						</div>
					</div>
				</q-card>
			</q-tab-panel>

			<!-- 5. Manajerial & 360 -->
			<q-tab-panel name="manajerial" class="q-pa-none">
				<q-card flat bordered class="q-pa-md">
					<div class="text-subtitle1 q-mb-sm">Default Kelompok & Override Jabatan</div>

					<q-banner v-if="!kelompok || !kelompok.defaultKompetensi || kelompok.defaultKompetensi.length === 0" class="bg-warning text-dark q-mb-md" rounded>
						<template v-slot:avatar>
							<q-icon name="warning" color="dark" />
						</template>
						Kelompok jabatan belum memiliki default kompetensi. Silakan atur di menu Kelompok Jabatan.
					</q-banner>

					<div v-else class="q-gutter-y-md">
						<q-list separator bordered>
							<q-item v-for="def in kelompok.defaultKompetensi" :key="def.kompetensiId">
								<q-item-section>
									<q-item-label class="text-weight-bold">{{ getKompetensiNama(def.kompetensiId) }}</q-item-label>
									<q-item-label caption>Kategori: {{ def.kategori }} | Default Kelompok: {{ def.nilaiStandard }}</q-item-label>
								</q-item-section>

								<q-item-section side class="row items-center no-wrap">
									<q-toggle
										:model-value="hasOverride(def.kompetensiId)"
										label="Override"
										left-label
										dense
										@update:model-value="(val) => toggleOverride(def, val)"
									/>
									<q-input
										v-if="hasOverride(def.kompetensiId)"
										:model-value="getOverrideValue(def.kompetensiId)"
										type="number"
										step="0.1"
										min="1"
										max="5"
										label="Nilai Override"
										dense
										outlined
										style="width: 120px;"
										class="q-ml-sm"
										@update:model-value="(val) => updateOverrideValue(def, Number(val))"
									/>
								</q-item-section>
							</q-item>
						</q-list>
					</div>
				</q-card>
			</q-tab-panel>
		</q-tab-panels>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { KelompokJabatanDTO, KompetensiDTO, StandarUpdate } from '@hcdp/contract'

const props = defineProps<{
	kelompok: KelompokJabatanDTO | null
	masterKompetensi: KompetensiDTO[]
}>()

const model = defineModel<StandarUpdate>({ required: true })
const tab = ref('profil')

const bidangOptions = computed(() => props.masterKompetensi.filter(k => k.kategori === 'bidang'))

function getKompetensiNama(id: string) {
	return props.masterKompetensi.find(k => k.id === id)?.nama || id
}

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

// Helper methods for Bidangs
function addBidang() {
	if (!model.value.bidangs) model.value.bidangs = []
	model.value.bidangs.push({
		kompetensiId: '',
		levelWajib: 'BAIK'
	})
}
function removeBidang(index: number) {
	model.value.bidangs?.splice(index, 1)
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
</script>
