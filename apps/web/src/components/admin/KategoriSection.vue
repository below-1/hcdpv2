<template>
	<div class="q-mb-lg">
		<div class="row justify-between items-center q-mb-sm">
			<div class="text-subtitle2">{{ title }}</div>
			<q-btn color="primary" icon="add" label="Tambah Kompetensi" dense unelevated @click="$emit('add')" />
		</div>

		<div v-if="items.length === 0" class="text-grey-7 text-caption text-center q-pa-md border-dashed">
			Belum ada kompetensi default. Klik "Tambah Kompetensi" di atas.
		</div>

		<q-list v-else separator bordered>
			<q-item v-for="(item, index) in items" :key="index" class="q-py-md">
				<q-item-section class="q-gutter-y-sm">
					<div class="row q-col-gutter-sm items-center">
						<div class="col-12 col-sm-8">
							<q-select
								v-model="item.kompetensiId"
								:options="masterKompetensi"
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
							<q-btn flat round color="negative" icon="delete" dense @click="$emit('remove', index)" />
						</div>
					</div>
				</q-item-section>
			</q-item>
		</q-list>
	</div>
</template>

<script setup lang="ts">
import type { KelompokKompetensiDefault, KompetensiDTO } from '@hcdp/contract'

defineProps<{
	title: string
	items: KelompokKompetensiDefault[]
	masterKompetensi: KompetensiDTO[]
}>()

defineEmits<{
	(e: 'add'): void
	(e: 'remove', index: number): void
}>()
</script>
