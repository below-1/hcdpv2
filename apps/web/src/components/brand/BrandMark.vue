<template>
	<svg
		:width="size"
		:height="size"
		viewBox="0 0 64 64"
		fill="none"
		role="img"
		aria-label="Logo hcdpv2"
		:style="{ display: 'block' }"
	>
		<circle v-if="dial" cx="32" cy="32" r="28.5" :stroke="stroke" stroke-width="1.4" opacity="0.35" />
		<path
			v-for="w in wedges"
			:key="w.id"
			:d="w.d"
			fill="var(--q-primary)"
		/>
		<circle cx="32" cy="32" r="3.2" :fill="stroke" />
	</svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

withDefaults(
	defineProps<{
		size?: number
		dial?: boolean
	}>(),
	{
		size: 40,
		dial: true
	}
)

const stroke = 'var(--hcdp-foreground)'

// Competency radar: 6 wedge "spokes" = the 6 penilaian dimensions.
// Staggered radii give an uneven, measured profile — not a generic gear.
const RADII = [26, 18.5, 23.5, 26, 18.5, 23.5]
const HALF = 21

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
	const rad = (deg * Math.PI) / 180
	return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function sectorPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
	const [ix0, iy0] = polar(cx, cy, r0, a0)
	const [ix1, iy1] = polar(cx, cy, r0, a1)
	const [ox1, oy1] = polar(cx, cy, r1, a1)
	const [ox0, oy0] = polar(cx, cy, r1, a0)
	return `M ${ix0.toFixed(2)} ${iy0.toFixed(2)} A ${r0} ${r0} 0 0 1 ${ix1.toFixed(2)} ${iy1.toFixed(2)} L ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${r1} ${r1} 0 0 1 ${ox0.toFixed(2)} ${oy0.toFixed(2)} Z`
}

const wedges = computed(() =>
	RADII.map((r, i) => ({
		id: i,
		d: sectorPath(32, 32, 5.5, r, i * 60 - HALF, i * 60 + HALF)
	}))
)
</script>
