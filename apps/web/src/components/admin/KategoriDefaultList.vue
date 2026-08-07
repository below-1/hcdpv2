<template>
	<div>
		<q-banner v-if="!defs || defs.length === 0" class="bg-warning text-dark q-mb-md" rounded>
			<template #avatar>
				<q-icon name="warning" color="dark" />
			</template>
			Kelompok jabatan belum memiliki default kompetensi. Silakan atur di menu Kelompok Jabatan.
		</q-banner>

		<template v-else>
			<!-- Header Summary & Actions -->
			<div class="row justify-between items-center q-mb-md flex-wrap gap-sm">
				<div>
					<div class="text-subtitle1 text-weight-bold">{{ title || 'Daftar Kompetensi' }}</div>
					<div class="text-caption text-grey-8">
						Nilai standar diambil dari Kelompok Jabatan. Aktifkan Override jika jabatan ini membutuhkan nilai khusus.
					</div>
				</div>
				<div class="row items-center q-gutter-x-sm">
					<q-chip dense color="primary" text-color="dark" class="text-weight-bold">
						{{ overriddenCount }} / {{ defs.length }} Overridden
					</q-chip>
					<q-btn
						v-if="clearAllOverrides && overriddenCount > 0"
						flat
						dense
						color="negative"
						label="Hapus Semua Override"
						@click="clearAllOverrides"
					/>
				</div>
			</div>

			<!-- Search filter -->
			<q-input
				v-if="defs.length > 5"
				v-model="searchQuery"
				placeholder="Cari kompetensi..."
				outlined
				dense
				clearable
				class="q-mb-md"
			>
				<template #prepend>
					<q-icon name="search" />
				</template>
			</q-input>

			<!-- Items List -->
			<div class="q-gutter-y-sm">
				<q-card
					v-for="def in filteredDefs"
					:key="def.kompetensiId"
					flat
					bordered
					class="q-pa-sm transition-generic"
					:class="hasOverride(def.kompetensiId) ? 'bg-card' : 'bg-card-muted opacity-80'"
				>
					<div class="row items-center justify-between q-col-gutter-sm">
						<!-- Toggle + Info -->
						<div class="col-12 col-md-5 row items-center no-wrap">
							<q-toggle
								:model-value="hasOverride(def.kompetensiId)"
								color="primary"
								@update:model-value="val => toggleOverride(def, val)"
							/>
							<div class="q-ml-xs overflow-hidden">
								<div
									class="text-weight-medium text-body2 cursor-pointer"
									:class="hasOverride(def.kompetensiId) ? 'text-foreground text-weight-bold' : 'text-grey-7'"
									@click="toggleOverride(def, !hasOverride(def.kompetensiId))"
								>
									{{ getKompetensiNama(def.kompetensiId) }}
								</div>
								<div class="text-caption text-grey-7">
									<q-chip dense size="xs" outline color="grey-7" class="q-ma-none">
										Default Kelompok: {{ def.nilaiStandard }}
									</q-chip>
								</div>
							</div>
						</div>

						<!-- Override Controls -->
						<div class="col-12 col-md-7 row items-center justify-end q-gutter-x-sm">
							<div class="text-caption text-grey-8 text-weight-medium q-mr-xs">
								Standar Nilai Override:
							</div>
							<q-btn-toggle
								:model-value="getClosestPreset(getOverrideValue(def.kompetensiId))"
								:disable="!hasOverride(def.kompetensiId)"
								toggle-color="primary"
								toggle-text-color="dark"
								color="grey-4"
								text-color="grey-9"
								padding="4px 12px"
								unelevated
								no-caps
								size="sm"
								:options="[
									{ label: '1', value: 1 },
									{ label: '2', value: 2 },
									{ label: '3', value: 3 },
									{ label: '4', value: 4 },
									{ label: '5', value: 5 }
								]"
								@update:model-value="val => updateOverrideValue(def, Number(val))"
							/>
							<q-input
								:model-value="getOverrideValue(def.kompetensiId)"
								:disable="!hasOverride(def.kompetensiId)"
								type="number"
								step="0.1"
								min="1"
								max="5"
								dense
								outlined
								style="width: 85px;"
								@update:model-value="val => updateOverrideValue(def, Number(val))"
							/>
						</div>
					</div>
				</q-card>
			</div>
		</template>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { KelompokKompetensiDefault } from '@hcdp/contract'

const props = defineProps<{
	title?: string
	defs: KelompokKompetensiDefault[]
	getKompetensiNama: (id: string) => string
	hasOverride: (kompetensiId: string) => boolean
	getOverrideValue: (kompetensiId: string) => number
	toggleOverride: (def: { kompetensiId: string; kategori: 'manajerial' | '360'; nilaiStandard: number }, active: boolean) => void
	updateOverrideValue: (def: { kompetensiId: string; kategori: 'manajerial' | '360' }, val: number) => void
	clearAllOverrides?: () => void
}>()

const searchQuery = ref('')

const filteredDefs = computed(() => {
	if (!searchQuery.value.trim()) return props.defs
	const q = searchQuery.value.toLowerCase()
	return props.defs.filter(def =>
		props.getKompetensiNama(def.kompetensiId).toLowerCase().includes(q)
	)
})

const overriddenCount = computed(() => {
	return props.defs.filter(def => props.hasOverride(def.kompetensiId)).length
})

function getClosestPreset(val: number): number {
	return Math.round(val)
}
</script>
