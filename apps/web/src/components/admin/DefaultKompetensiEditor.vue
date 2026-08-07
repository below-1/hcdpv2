<template>
	<q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
		<q-card style="min-width: 600px; max-width: 800px;">
			<q-card-section class="row items-center">
				<div class="text-h6">Edit Default Kompetensi — {{ kelompok.nama }}</div>
				<q-space />
				<q-btn icon="close" flat round dense v-close-popup />
			</q-card-section>

			<q-separator />

			<q-card-section class="q-gutter-y-md">
				<div v-if="loading" class="flex flex-center q-pa-md">
					<q-spinner color="primary" size="2em" />
				</div>
				<div v-else>
					<div class="row justify-between items-center q-mb-sm">
						<div class="text-subtitle2">Daftar Kompetensi Default</div>
						<q-btn color="primary" icon="add" label="Tambah Kompetensi" dense unelevated @click="addRow" />
					</div>

					<div v-if="items.length === 0" class="text-grey-7 text-caption text-center q-pa-md border-dashed">
						Belum ada kompetensi default. Klik "Tambah Kompetensi" di atas.
					</div>

					<q-list v-else separator bordered>
						<q-item v-for="(item, index) in items" :key="index" class="q-py-md">
							<q-item-section class="q-gutter-y-sm">
								<div class="row q-col-gutter-sm items-center">
									<div class="col-12 col-sm-5">
										<q-select
											v-model="item.kompetensiId"
											:options="availableKompetensi"
											option-value="id"
											option-label="nama"
											label="Kompetensi"
											dense
											outlined
											emit-value
											map-options
											:rules="[val => !!val || 'Wajib dipilih']"
										/>
									</div>
									<div class="col-12 col-sm-3">
										<q-select
											v-model="item.kategori"
											:options="['manajerial', '360']"
											label="Kategori"
											dense
											outlined
											:rules="[val => !!val || 'Wajib dipilih']"
										/>
									</div>
									<div class="col-12 col-sm-3">
										<q-input
											v-model.number="item.nilaiStandard"
											type="number"
											step="0.1"
											min="1"
											max="5"
											label="Nilai Standar (1-5)"
											dense
											outlined
											:rules="[val => (val >= 1 && val <= 5) || 'Nilai 1 - 5']"
										/>
									</div>
									<div class="col-12 col-sm-1 text-right">
										<q-btn flat round color="negative" icon="delete" dense @click="removeRow(index)" />
									</div>
								</div>
							</q-item-section>
						</q-item>
					</q-list>
				</div>
			</q-card-section>

			<q-card-actions align="right">
				<q-btn flat label="Batal" v-close-popup />
				<q-btn color="primary" label="Simpan Default" :loading="saving" unelevated @click="save" />
			</q-card-actions>
		</q-card>
	</q-dialog>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { KelompokJabatanDTO, KelompokKompetensiDefault, KompetensiDTO } from '@hcdp/contract'

const props = defineProps<{
	modelValue: boolean
	kelompok: KelompokJabatanDTO
}>()

const emit = defineEmits<{
	(e: 'update:modelValue', value: boolean): void
	(e: 'saved'): void
}>()

const $q = useQuasar()
const loading = ref(false)
const saving = ref(false)
const availableKompetensi = ref<KompetensiDTO[]>([])
const items = ref<KelompokKompetensiDefault[]>([])

async function loadMasterData() {
	loading.value = true
	try {
		const res = await api.kompetensi.list()
		availableKompetensi.value = res.items
	} catch (e) {
		console.error('Failed to load kompetensi', e)
	} finally {
		loading.value = false
	}
}

watch(
	() => props.kelompok,
	(newVal) => {
		items.value = newVal?.defaultKompetensi ? JSON.parse(JSON.stringify(newVal.defaultKompetensi)) : []
	},
	{ immediate: true }
)

function addRow() {
	items.value.push({
		kompetensiId: '',
		kategori: 'manajerial',
		nilaiStandard: 3.0
	})
}

function removeRow(index: number) {
	items.value.splice(index, 1)
}

async function save() {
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
		await api.kelompokJabatan.setDefaultKompetensi(props.kelompok.id, items.value)
		$q.notify({ type: 'positive', message: 'Default kompetensi berhasil disimpan' })
		emit('saved')
		emit('update:modelValue', false)
	} catch (err: any) {
		$q.notify({ type: 'negative', message: err.message || 'Gagal menyimpan default' })
	} finally {
		saving.value = false
	}
}

onMounted(loadMasterData)
</script>
