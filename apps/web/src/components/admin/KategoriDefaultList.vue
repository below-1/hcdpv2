<template>
	<div>
		<q-banner v-if="!defs || defs.length === 0" class="bg-warning text-dark q-mb-md" rounded>
			<template v-slot:avatar>
				<q-icon name="warning" color="dark" />
			</template>
			Kelompok jabatan belum memiliki default kompetensi. Silakan atur di menu Kelompok Jabatan.
		</q-banner>

		<div v-else class="q-gutter-y-md">
			<q-list separator bordered>
				<q-item v-for="def in defs" :key="def.kompetensiId">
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
	</div>
</template>

<script setup lang="ts">
import type { KelompokKompetensiDefault } from '@hcdp/contract'

defineProps<{
	defs: KelompokKompetensiDefault[]
	getKompetensiNama: (id: string) => string
	hasOverride: (kompetensiId: string) => boolean
	getOverrideValue: (kompetensiId: string) => number
	toggleOverride: (def: { kompetensiId: string; kategori: 'manajerial' | '360'; nilaiStandard: number }, active: boolean) => void
	updateOverrideValue: (def: { kompetensiId: string; kategori: 'manajerial' | '360' }, val: number) => void
}>()
</script>
