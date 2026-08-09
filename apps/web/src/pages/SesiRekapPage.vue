<template>
	<q-page class="q-pa-md rekap-page">
		<div v-if="error" class="text-center text-negative q-pa-xl">
			Terjadi kesalahan saat memuat rekap nilai.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="loadData" class="q-mt-sm" />
		</div>

		<template v-else>
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" :to="`/sesi/${sesiId}`" class="q-mr-sm" />
					<div>
						<div class="text-h5">Rekap Nilai</div>
						<div class="text-caption text-muted">{{ rekap?.sesiNama }} · {{ rekap?.rows.length ?? 0 }} penugasan</div>
					</div>
				</div>

				<div class="row q-gutter-x-sm items-center wrap">
					<q-input
						v-model="quickFilter"
						dense
						outlined
						clearable
						debounce="250"
						placeholder="Cari NIP / Nama / Jabatan"
						class="rekap-search"
					>
						<template #prepend>
							<q-icon name="search" />
						</template>
					</q-input>

					<!-- Column Pinning Dropdown -->
					<q-btn-dropdown outline color="primary" icon="push_pin" label="Pin Kolom Kiri" class="q-mr-xs">
						<q-list dense style="min-width: 190px;">
							<q-item-label header class="text-caption text-weight-bold">Pin Kolom di Kiri Grid</q-item-label>
							<q-item v-for="c in identityColsConfig" :key="c.key" clickable @click="togglePin(c.key)">
								<q-item-section side>
									<q-checkbox :model-value="isPinned(c.key)" dense @update:model-value="togglePin(c.key)" />
								</q-item-section>
								<q-item-section class="text-caption">{{ c.label }}</q-item-section>
							</q-item>
						</q-list>
					</q-btn-dropdown>

					<q-btn outline color="primary" icon="file_download" label="Ekspor CSV" :disable="!gridApi" @click="exportCsv" />
					<q-btn flat color="primary" icon="refresh" label="Muat Ulang" :loading="loading" @click="loadData" />
				</div>
			</div>

			<q-banner dense class="bg-card text-muted q-mb-sm rounded-borders">
				<template #avatar>
					<q-icon name="info" color="primary" />
				</template>
				Sel kosong berarti belum dinilai. Nilai per item adalah nilai konversi; kolom Total adalah jumlah nilai konversi dimensi.
			</q-banner>

			<!-- ag-grid -->
			<q-card flat bordered class="rekap-card">
				<div
					:class="$q.dark.isActive ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'"
					class="rekap-grid"
				>
					<SkeletonBlock v-if="loading" variant="grid" :rows="9" :head-cols="12" :row-cols="12" />
					<ag-grid-vue
						v-else
						style="height: 100%; width: 100%;"
						theme="legacy"
						:column-defs="columnDefs"
						:row-data="rowData"
						:default-col-def="defaultColDef"
						:row-height="38"
						:header-height="36"
						:group-header-height="36"
						:enable-cell-text-selection="true"
						:suppress-row-click-selection="true"
						@grid-ready="onGridReady"
					/>
				</div>
			</q-card>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { AgGridVue } from 'ag-grid-vue3'
import type { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import { api } from '../api/client'
import { BOX_LABEL, JENIS_DIKLAT, ITEM_SYARAT, POTENSI_ITEM_KEYS } from '@hcdp/domain'
import type { JenisDiklat, ItemSyarat } from '@hcdp/domain'
import type { KompetensiDTO, SesiRekapResponse } from '@hcdp/contract'
import SkeletonBlock from '../components/SkeletonBlock.vue'

ModuleRegistry.registerModules([AllCommunityModule])

const route = useRoute()
const $q = useQuasar()
const sesiId = computed(() => route.params.id as string)

const loading = ref(false)
const error = ref<string | null>(null)
const rekap = ref<SesiRekapResponse | null>(null)
const kompetensiList = ref<KompetensiDTO[]>([])
const quickFilter = ref('')
const gridApi = ref<GridApi | null>(null)

type IdentityColKey = 'no' | 'nip' | 'nama' | 'jabatan' | 'status'

const identityColsConfig: { key: IdentityColKey; label: string }[] = [
	{ key: 'no', label: 'No' },
	{ key: 'nip', label: 'NIP' },
	{ key: 'nama', label: 'Nama ASN' },
	{ key: 'jabatan', label: 'Jabatan' },
	{ key: 'status', label: 'Status' }
]

const pinnedLeftCols = ref<IdentityColKey[]>(['no', 'nip', 'nama', 'jabatan', 'status'])

function isPinned(key: IdentityColKey): boolean {
	return pinnedLeftCols.value.includes(key)
}

function togglePin(key: IdentityColKey) {
	if (isPinned(key)) {
		pinnedLeftCols.value = pinnedLeftCols.value.filter((k) => k !== key)
	} else {
		pinnedLeftCols.value.push(key)
	}
}

const DIMENSION_META = [
	{ key: 'bidang', label: 'Bidang' },
	{ key: 'manajerial', label: 'Manajerial' },
	{ key: '360', label: '360°' },
	{ key: 'diklat', label: 'Diklat' },
	{ key: 'syarat', label: 'Syarat' },
	{ key: 'potensi', label: 'Potensi' }
] as const

const SYARAT_LABEL: Record<ItemSyarat, string> = {
	pangkat: 'Pangkat',
	jenjangPendidikan: 'Jenjang Pendidikan',
	bidangIlmu: 'Bidang Ilmu',
	pengalaman: 'Pengalaman',
	predikatSKP: 'Predikat SKP'
}

const DIKLAT_LABEL: Record<JenisDiklat, string> = {
	teknis: 'Teknis',
	manajerial: 'Manajerial',
	fungsional: 'Fungsional'
}

const defaultColDef: ColDef = {
	sortable: true,
	resizable: true,
	filter: true,
	minWidth: 90
}

function onGridReady(params: GridReadyEvent) {
	gridApi.value = params.api
}

watch(quickFilter, (val) => {
	gridApi.value?.setGridOption('quickFilterText', val)
})

function itemColumn(dimension: (typeof DIMENSION_META)[number]['key'], id: string, headerName: string, tooltip?: string): ColDef {
	const col: ColDef = {
		headerName,
		field: `nilai.${dimension}.${id}`,
		valueGetter: (p) => p.data?.nilai?.[dimension]?.[id] ?? null,
		valueFormatter: (p) => (p.value == null ? '' : String(p.value)),
		width: 110,
		headerClass: 'rekap-item-header',
		cellClass: 'rekap-item-cell'
	}
	if (tooltip) {
		col.headerTooltip = tooltip
	}
	return col
}

function totalColumn(dimension: (typeof DIMENSION_META)[number]['key']): ColDef {
	return {
		headerName: 'Total',
		field: `totals.${dimension}`,
		width: 80,
		sortable: true,
		cellClass: 'rekap-total-cell',
		headerClass: 'rekap-total-header'
	}
}

const columnDefs = computed<Array<ColDef | ColGroupDef>>(() => {
	const cols: Array<ColDef | ColGroupDef> = [
		{ headerName: 'No', valueGetter: (p) => (p.node ? p.node.rowIndex ?? 0 : 0) + 1, width: 60, pinned: isPinned('no') ? 'left' : null, sortable: false, filter: false, cellClass: 'rekap-item-cell' },
		{ field: 'asn.nip', headerName: 'NIP', pinned: isPinned('nip') ? 'left' : null, width: 160 },
		{ field: 'asn.nama', headerName: 'Nama ASN', pinned: isPinned('nama') ? 'left' : null, width: 200 },
		{ field: 'asn.jabatanNama', headerName: 'Jabatan', pinned: isPinned('jabatan') ? 'left' : null, width: 220 },
		{ field: 'status', headerName: 'Status', pinned: isPinned('status') ? 'left' : null, width: 120, cellRenderer: statusCellRenderer }
	]

	for (const dim of DIMENSION_META) {
		const children: ColDef[] = []
		if (dim.key === 'diklat') {
			for (const jenis of JENIS_DIKLAT) {
				children.push(itemColumn(dim.key, jenis, DIKLAT_LABEL[jenis]))
			}
		} else if (dim.key === 'syarat') {
			for (const item of ITEM_SYARAT) {
				children.push(itemColumn(dim.key, item, SYARAT_LABEL[item]))
			}
		} else if (dim.key === 'potensi') {
			for (const key of POTENSI_ITEM_KEYS) {
				children.push(itemColumn(dim.key, key, key))
			}
		} else {
			const ids = rekap.value?.columns?.[dim.key] ?? []
			for (const id of ids) {
				const k = kompetensiList.value.find((c) => c.id === id)
				const header = k ? k.nama : id
				children.push(itemColumn(dim.key, id, header, k ? `${k.kode} - ${k.nama}` : undefined))
			}
		}
		children.push(totalColumn(dim.key))
		cols.push({ headerName: dim.label, children })
	}

	cols.push({
		field: 'skorAkhir',
		headerName: 'Skor Akhir',
		pinned: 'right',
		width: 120,
		sortable: true,
		valueFormatter: (p) => (p.value == null ? '-' : String(p.value)),
		cellClass: 'rekap-total-cell text-primary text-weight-bold',
		headerClass: 'rekap-total-header'
	})

	cols.push({
		field: 'kategoriPotensi',
		headerName: 'Kategori Potensi',
		pinned: 'right',
		width: 150,
		sortable: true,
		valueGetter: (p) => p.data?.kategoriPotensi ?? null,
		valueFormatter: (p) => (p.value ?? '-')
	})

	cols.push({
		field: 'box',
		headerName: 'Box',
		pinned: 'right',
		width: 150,
		sortable: true,
		valueGetter: (p) => p.data?.box ?? null,
		cellRenderer: boxCellRenderer
	})

	return cols
})

const rowData = computed(() => rekap.value?.rows ?? [])

function statusCellRenderer(params: { value: string }): string {
	const map: Record<string, string> = {
		belum: 'bg-grey-6',
		disubmit: 'bg-positive'
	}
	const color = map[params.value] ?? 'bg-grey-6'
	return `<span class="rekap-status-chip ${color}">${params.value}</span>`
}

function boxCellRenderer(params: { value: number | null }): string {
	if (params.value == null) return '<span class="text-grey-6">-</span>'
	const label = BOX_LABEL[params.value] ?? String(params.value)
	return `<span class="box-chip box-chip-${params.value}"><span class="box-chip-num">${params.value}</span><span class="box-chip-label">${label}</span></span>`
}

function exportCsv() {
	gridApi.value?.exportDataAsCsv({
		fileName: `rekap-sesi-${sesiId.value}.csv`,
		processCellCallback: (params) => (params.value == null ? '' : params.value)
	})
}

async function loadData() {
	loading.value = true
	error.value = null
	try {
		const [rekapData, kompetensi] = await Promise.all([
			api.sesi.rekap(sesiId.value),
			api.kompetensi.list()
		])
		rekap.value = rekapData
		kompetensiList.value = kompetensi.items
	} catch (err) {
		error.value = err instanceof Error ? err.message : 'Gagal memuat rekap'
	} finally {
		loading.value = false
	}
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.rekap-page {
	height: calc(100vh - 50px);
	min-height: 0;
	display: flex;
	flex-direction: column;
}

.rekap-search {
	width: 260px;
}

@media (max-width: 599.98px) {
	.rekap-search {
		width: 100%;
	}
}

.rekap-card {
	flex: 1 1 auto;
	min-height: 0;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	border-radius: 8px;
}

.rekap-grid {
	flex: 1 1 auto;
	min-height: 0;
	width: 100%;
}

:deep(.rekap-item-cell) {
	text-align: center;
}

:deep(.rekap-total-cell) {
	text-align: center;
	font-weight: 700;
	background-color: color-mix(in oklch, var(--q-primary) 6%, transparent);
}

:deep(.rekap-total-header) {
	font-weight: 700;
	color: var(--q-primary, #f59e0b);
}

.rekap-status-chip {
	color: #fff;
	padding: 2px 8px;
	border-radius: 4px;
	font-size: 12px;
	font-weight: 600;
}
</style>
