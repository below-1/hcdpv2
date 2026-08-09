<template>
	<div v-if="variant === 'grid'" class="skeleton-block skeleton-grid">
		<div class="skeleton-grid-head">
			<div v-for="i in headCols" :key="i" class="skeleton-head-cell">
				<q-skeleton type="rect" />
			</div>
		</div>
		<div v-for="r in rows" :key="r" class="skeleton-grid-row">
			<div v-for="c in rowCols" :key="c" class="skeleton-row-cell">
				<q-skeleton type="rect" :width="cellWidth(c)" height="16px" />
			</div>
		</div>
	</div>

	<div v-else-if="variant === 'stat'" class="row q-col-gutter-md">
		<div v-for="i in cols" :key="i" class="col-12 col-sm-6 col-md-3">
			<q-card flat bordered>
				<q-card-section class="q-gutter-y-sm">
					<q-skeleton type="text" width="50%" height="14px" />
					<q-skeleton type="text" width="35%" height="28px" />
				</q-card-section>
			</q-card>
		</div>
	</div>
</template>

<script setup lang="ts">
withDefaults(
	defineProps<{
		variant: 'grid' | 'stat'
		rows?: number
		cols?: number
		headCols?: number
		rowCols?: number
	}>(),
	{
		rows: 8,
		cols: 4,
		headCols: 6,
		rowCols: 6
	}
)

function cellWidth(col: number): string {
	const widths = ['90%', '70%', '80%', '60%', '75%', '65%']
	return widths[(col - 1) % widths.length] ?? '80%'
}
</script>

<style scoped lang="scss">
.skeleton-grid {
	width: 100%;
	height: 100%;
	overflow: hidden;
}

.skeleton-grid-head {
	display: flex;
	gap: 12px;
	padding: 10px 12px;
	border-bottom: 1px solid var(--hcdp-separator);
}

.skeleton-head-cell {
	flex: 1 1 0;
	min-width: 0;
}

.skeleton-grid-row {
	display: flex;
	gap: 12px;
	padding: 12px;
	border-bottom: 1px solid var(--hcdp-separator-subtle);
}

.skeleton-row-cell {
	flex: 1 1 0;
	min-width: 0;
}
</style>
