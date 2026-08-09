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
import { ref, computed, watch, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { KelompokJabatanDTO, KelompokKompetensiDefault, KompetensiDTO } from '@hcdp/contract'
import KategoriSection from './KategoriSection.vue'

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

const manajerialKompetensi = computed(() => availableKompetensi.value.filter(k => k.kategori === 'manajerial'))
const tigaEnamNolKompetensi = computed(() => availableKompetensi.value.filter(k => k.kategori === '360'))

const manajerialItems = computed(() => items.value.filter(i => i.kategori === 'manajerial'))
const tigaEnamNolItems = computed(() => items.value.filter(i => i.kategori === '360'))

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
	} catch (err) {
		$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal menyimpan default' })
	} finally {
		saving.value = false
	}
}

onMounted(loadMasterData)
</script>
