<template>
	<q-card flat bordered class="q-pa-md">
		<div class="text-h6 q-mb-md">Tambah Penugasan Penilaian</div>

		<div class="row q-col-gutter-md items-center">
			<div class="col-12 col-md-5">
				<q-select
					v-model="selectedAsnId"
					:options="asnOptions"
					option-value="id"
					option-label="nama"
					label="Pilih ASN"
					outlined
					dense
					emit-value
					map-options
					:loading="loadingOptions"
					:disable="loadingOptions || submitting || checkingStandard"
					@update:model-value="onAsnSelect"
				>
					<template v-slot:option="scope">
						<q-item v-bind="scope.itemProps">
							<q-item-section>
								<q-item-label>{{ scope.opt.nama }}</q-item-label>
								<q-item-label caption>NIP: {{ scope.opt.nip }}</q-item-label>
							</q-item-section>
						</q-item>
					</template>
				</q-select>
			</div>

			<div class="col-12 col-md-5">
				<q-select
					v-model="selectedPenilaiId"
					:options="penilaiOptions"
					option-value="id"
					option-label="nama"
					label="Pilih Penilai"
					outlined
					dense
					emit-value
					map-options
					:loading="loadingOptions"
					:disable="loadingOptions || submitting"
				/>
			</div>

			<div class="col-12 col-md-2">
				<q-btn
					color="primary"
					label="Tugaskan"
					icon="person_add"
					class="full-width"
					:loading="submitting"
					:disabled="!canSubmit"
					unelevated
					@click="assign"
				/>
			</div>
		</div>

		<!-- Standar check indicator -->
		<q-banner v-if="checkingStandard" class="bg-card-muted text-muted q-mt-md" rounded>
			<template v-slot:avatar>
				<q-spinner size="18px" color="primary" />
			</template>
			Memeriksa Standar Kompetensi aktif...
		</q-banner>

		<!-- Warning when ASN lacks active standard -->
		<q-banner v-else-if="noStandardWarning" class="bg-warning text-dark q-mt-md" rounded>
			<template v-slot:avatar>
				<q-icon name="warning" color="dark" />
			</template>
			ASN yang dipilih belum memiliki Standar Kompetensi aktif untuk jabatannya.
			<template v-slot:action>
				<q-btn
					flat
					color="dark"
					label="Buat Standar"
					:to="selectedAsn?.jabatanId ? `/standar/new?jabatanId=${selectedAsn.jabatanId}` : '/standar/new'"
				/>
			</template>
		</q-banner>
	</q-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { AsnDTO, PenggunaDTO } from '@hcdp/contract'

const props = defineProps<{
	sesiId: string
}>()

const emit = defineEmits<{
	(e: 'assigned'): void
}>()

const $q = useQuasar()
const submitting = ref(false)
const loadingOptions = ref(false)
const checkingStandard = ref(false)
const asnOptions = ref<AsnDTO[]>([])
const penilaiOptions = ref<PenggunaDTO[]>([])

const selectedAsnId = ref<string | null>(null)
const selectedPenilaiId = ref<string | null>(null)
const noStandardWarning = ref(false)

const selectedAsn = computed(() => {
	return asnOptions.value.find(a => a.id === selectedAsnId.value) || null
})

const canSubmit = computed(() => {
	return !!selectedAsnId.value && !!selectedPenilaiId.value && !noStandardWarning.value
})

async function loadData() {
	loadingOptions.value = true
	try {
		const [asnRes, penilaiRes] = await Promise.all([
			api.asn.list({ pageSize: 100 }),
			api.pengguna.list({ role: 'penilai' })
		])
		asnOptions.value = asnRes.items
		penilaiOptions.value = penilaiRes.items
	} catch (e) {
		console.error('Failed to load assign options', e)
	} finally {
		loadingOptions.value = false
	}
}

async function onAsnSelect(asnId: string) {
	noStandardWarning.value = false
	if (!asnId) return

	const asn = asnOptions.value.find(a => a.id === asnId)
	if (!asn || !asn.jabatanId) {
		noStandardWarning.value = true
		return
	}

	checkingStandard.value = true
	try {
		const res = await api.standar.list({ jabatanId: asn.jabatanId })
		const hasActive = res.items.some(s => s.aktif)
		if (!hasActive) {
			noStandardWarning.value = true
		}
	} catch (e) {
		console.error('Failed to check active standard', e)
	} finally {
		checkingStandard.value = false
	}
}

async function assign() {
	if (!selectedAsnId.value || !selectedPenilaiId.value) return

	submitting.value = true
	try {
		await api.penugasan.create(props.sesiId, {
			asnId: selectedAsnId.value,
			penilaiId: selectedPenilaiId.value
		})
		$q.notify({ type: 'positive', message: 'Penugasan berhasil ditambahkan' })
		selectedAsnId.value = null
		selectedPenilaiId.value = null
		noStandardWarning.value = false
		emit('assigned')
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menambahkan penugasan' })
	} finally {
		submitting.value = false
	}
}

onMounted(loadData)
</script>
