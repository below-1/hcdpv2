<template>
	<div
		class="brand-logo"
		:class="{ 'brand-logo--stacked column items-center': stacked }"
		:style="{ '--brand-size': size + 'px' }"
	>
		<BrandMark :size="size" :dial="dial" />
		<div class="brand-logo__text" :class="{ 'text-center': stacked, 'q-ml-sm': !stacked, 'q-mt-xs': stacked }">
			<div class="brand-logo__name">{{ name }}</div>
			<div v-if="subtitle" class="brand-logo__subtitle">{{ subtitle }}</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import BrandMark from './BrandMark.vue'

withDefaults(
	defineProps<{
		size?: number
		name?: string
		subtitle?: string
		stacked?: boolean
		dial?: boolean
	}>(),
	{
		size: 40,
		name: 'hcdpv2',
		subtitle: '',
		stacked: false,
		dial: true
	}
)
</script>

<style lang="scss">
.brand-logo {
	display: inline-flex;
	align-items: center;
}

.brand-logo--stacked {
	width: max-content;
}

.brand-logo:not(.brand-logo--stacked) .brand-logo__text {
	align-self: stretch;
}

.brand-logo__text {
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.brand-logo__name {
	font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
	font-weight: 800;
	letter-spacing: -0.02em;
	line-height: 1;
	font-size: calc(var(--brand-size) * 0.46);
	color: var(--hcdp-foreground);
}

.brand-logo__subtitle {
	margin-top: 5px;
	font-size: 11px;
	font-weight: 700;
	letter-spacing: 0.14em;
	text-transform: uppercase;
	color: var(--hcdp-subtle-foreground);
}
</style>
