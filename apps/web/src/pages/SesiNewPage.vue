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
					<div class="text-subtitle2 q-mb-xs">Bobot Dimensi Penilaian (%)</div>
					<div class="text-caption text-grey-7 q-mb-sm">Set bobot per dimensi (total harus 100%).</div>
					<div class="row q-col-gutter-sm">
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot.bidang" type="number" label="Bidang (%)" outlined dense min="1" max="100" />
						</div>
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot.manajerial" type="number" label="Manajerial (%)" outlined dense min="1" max="100" />
						</div>
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot['360']" type="number" label="360° (%)" outlined dense min="1" max="100" />
						</div>
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot.diklat" type="number" label="Diklat (%)" outlined dense min="1" max="100" />
						</div>
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot.syarat" type="number" label="Syarat (%)" outlined dense min="1" max="100" />
						</div>
						<div class="col-6 col-sm-4">
							<q-input v-model.number="bobot.potensi" type="number" label="Potensi (%)" outlined dense min="1" max="100" />
						</div>
					</div>
					<div class="q-mt-xs text-caption" :class="totalBobot === 100 ? 'text-positive' : 'text-negative'">
						Total Bobot: {{ totalBobot }}% {{ totalBobot !== 100 ? '(harus 100%)' : '✓' }}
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

const bobot = reactive({ ...DEFAULT_BOBOT_DIMENSI })

const totalBobot = computed(() => {
	return (bobot.bidang || 0) + (bobot.manajerial || 0) + (bobot['360'] || 0) + (bobot.diklat || 0) + (bobot.syarat || 0) + (bobot.potensi || 0)
})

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
