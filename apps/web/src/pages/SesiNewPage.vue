<template>
	<q-page class="q-pa-md">
		<div class="row items-center q-mb-md">
			<q-btn flat round icon="arrow_back" to="/sesi" class="q-mr-sm" />
			<div class="text-h5">Buat Sesi Penilaian Baru</div>
		</div>

		<q-card flat bordered style="max-width: 600px;" class="q-pa-md">
			<q-form @submit="createSesi" class="q-gutter-y-md">
				<q-input
					v-model="nama"
					label="Nama Sesi *"
					outlined
					dense
					autofocus
					:rules="[val => !!val.trim() || 'Nama sesi wajib diisi']"
				/>

				<q-input
					v-model="periode"
					label="Periode Sesi *"
					outlined
					dense
					readonly
					:rules="[val => !!val || 'Periode sesi wajib diisi']"
				>
					<template v-slot:append>
						<q-icon name="event" class="cursor-pointer">
							<q-popup-proxy cover transition-show="scale" transition-hide="scale">
								<q-date v-model="dateRange" range mask="YYYY-MM-DD" @update:model-value="onDateUpdate">
									<div class="row items-center justify-end">
										<q-btn v-close-popup label="Tutup" color="primary" flat />
									</div>
								</q-date>
							</q-popup-proxy>
						</q-icon>
					</template>
				</q-input>

				<div class="q-mt-md">
					<div class="row items-center justify-between q-mb-xs">
						<div class="text-subtitle2">Bobot Dimensi Penilaian (%)</div>
						<div class="row q-gutter-x-xs">
							<q-btn size="xs" outline color="primary" label="Preset Default" @click="applyPreset('default')" />
							<q-btn size="xs" outline color="secondary" label="Fokus Kompetensi" @click="applyPreset('kompetensi')" />
						</div>
					</div>
					<div class="text-caption text-grey-7 q-mb-sm">Atur bobot tiap dimensi menggunakan slider atau input angka (total harus 100%).</div>

					<!-- Visual Distribution Breakdown Bar -->
					<div class="q-mb-md">
						<div class="row no-wrap rounded-borders overflow-hidden" style="height: 12px; background: rgba(255,255,255,0.1);">
							<div :style="{ width: (bobot.bidang || 0) + '%', background: '#FFD700' }" class="transition-width" title="Bidang"></div>
							<div :style="{ width: (bobot.manajerial || 0) + '%', background: '#008080' }" class="transition-width" title="Manajerial"></div>
							<div :style="{ width: (bobot['360'] || 0) + '%', background: '#9C27B0' }" class="transition-width" title="360°"></div>
							<div :style="{ width: (bobot.diklat || 0) + '%', background: '#FF9800' }" class="transition-width" title="Diklat"></div>
							<div :style="{ width: (bobot.syarat || 0) + '%', background: '#E65100' }" class="transition-width" title="Syarat"></div>
							<div :style="{ width: (bobot.potensi || 0) + '%', background: '#2196F3' }" class="transition-width" title="Potensi"></div>
						</div>
					</div>

					<!-- Sliders & Inputs per dimension -->
					<div class="q-gutter-y-sm">
						<div v-for="dim in dimensions" :key="dim.key" class="row items-center q-col-gutter-sm">
							<div class="col-4 col-sm-3 text-caption text-weight-medium">
								<q-badge :style="{ background: dim.color }" class="q-mr-xs" style="width: 8px; height: 8px; border-radius: 50%; display: inline-block; padding: 0;" />
								{{ dim.label }}
							</div>
							<div class="col-5 col-sm-6">
								<q-slider
									v-model.number="bobot[dim.key]"
									:min="0"
									:max="100"
									:step="1"
									dense
									:color="dim.quasarColor"
								/>
							</div>
							<div class="col-3 col-sm-3">
								<q-input
									v-model.number="bobot[dim.key]"
									type="number"
									outlined
									dense
									min="0"
									max="100"
									suffix="%"
								/>
							</div>
						</div>
					</div>

					<div class="q-mt-sm row items-center justify-between">
						<div class="text-caption" :class="totalBobot === 100 ? 'text-positive text-weight-bold' : 'text-negative text-weight-bold'">
							Total Bobot: {{ totalBobot }}% {{ totalBobot === 100 ? '✓ Pas 100%' : `(Selisih ${100 - totalBobot}%)` }}
						</div>
						<q-btn v-if="totalBobot !== 100" size="xs" flat color="warning" label="Normalize to 100%" @click="normalizeBobot" />
					</div>
				</div>

				<div class="row justify-end q-gutter-x-sm q-mt-md">
					<q-btn flat label="Batal" to="/sesi" />
					<q-btn color="primary" label="Buat Sesi" type="submit" :loading="submitting" :disable="totalBobot !== 100" unelevated />
				</div>
			</q-form>
		</q-card>
	</q-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import { DEFAULT_BOBOT_DIMENSI } from '@hcdp/domain'

const router = useRouter()
const $q = useQuasar()

const nama = ref('')
const periode = ref('')
const dateRange = ref<{ from: string; to: string } | string | null>(null)
const submitting = ref(false)

type DimKey = 'bidang' | 'manajerial' | '360' | 'diklat' | 'syarat' | 'potensi'

const dimensions: { key: DimKey; label: string; color: string; quasarColor: string }[] = [
	{ key: 'bidang', label: 'Bidang', color: '#FFD700', quasarColor: 'warning' },
	{ key: 'manajerial', label: 'Manajerial', color: '#008080', quasarColor: 'teal' },
	{ key: '360', label: '360°', color: '#9C27B0', quasarColor: 'purple' },
	{ key: 'diklat', label: 'Diklat', color: '#FF9800', quasarColor: 'orange' },
	{ key: 'syarat', label: 'Syarat', color: '#E65100', quasarColor: 'deep-orange' },
	{ key: 'potensi', label: 'Potensi', color: '#2196F3', quasarColor: 'blue' }
]

const bobot = reactive({ ...DEFAULT_BOBOT_DIMENSI })

const totalBobot = computed(() => {
	return (bobot.bidang || 0) + (bobot.manajerial || 0) + (bobot['360'] || 0) + (bobot.diklat || 0) + (bobot.syarat || 0) + (bobot.potensi || 0)
})

function applyPreset(preset: 'default' | 'kompetensi') {
	if (preset === 'default') {
		Object.assign(bobot, DEFAULT_BOBOT_DIMENSI)
	} else if (preset === 'kompetensi') {
		bobot.bidang = 30
		bobot.manajerial = 30
		bobot['360'] = 15
		bobot.diklat = 10
		bobot.syarat = 10
		bobot.potensi = 5
	}
}

function normalizeBobot() {
	const sum = totalBobot.value
	if (sum === 0) return
	const raw = {
		bidang: Math.round((bobot.bidang / sum) * 100),
		manajerial: Math.round((bobot.manajerial / sum) * 100),
		'360': Math.round((bobot['360'] / sum) * 100),
		diklat: Math.round((bobot.diklat / sum) * 100),
		syarat: Math.round((bobot.syarat / sum) * 100),
		potensi: Math.round((bobot.potensi / sum) * 100)
	}
	const newSum = raw.bidang + raw.manajerial + raw['360'] + raw.diklat + raw.syarat + raw.potensi
	const diff = 100 - newSum
	raw.bidang += diff
	Object.assign(bobot, raw)
}

function onDateUpdate(val: { from: string; to: string } | string | null) {
	if (val && typeof val === 'object' && val.from && val.to) {
		periode.value = `${val.from} - ${val.to}`
	} else if (typeof val === 'string') {
		periode.value = `${val} - ${val}`
	} else {
		periode.value = ''
	}
}

async function createSesi() {
	if (!nama.value.trim() || !periode.value.trim() || totalBobot.value !== 100) return

	submitting.value = true
	try {
		const created = await api.sesi.create({
			nama: nama.value.trim(),
			periode: periode.value.trim() || null,
			bobotDimensi: { ...bobot }
		})
		$q.notify({ type: 'positive', message: 'Sesi penilaian berhasil dibuat' })
		router.push(`/sesi/${created.id}`)
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal membuat sesi' })
	} finally {
		submitting.value = false
	}
}
</script>

<style scoped>
.transition-width {
	transition: width 0.3s ease;
}
</style>
