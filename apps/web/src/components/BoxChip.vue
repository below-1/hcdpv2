<template>
	<span v-if="box !== null" :class="['box-chip', `box-chip-${box}`]">
		{{ label }}
	</span>
	<span v-else class="text-grey-6">-</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BOX_LABEL } from '@hcdp/domain'

const props = defineProps<{
	box: number | null
}>()

const label = computed(() => (props.box !== null ? (BOX_LABEL[props.box] ?? String(props.box)) : '-'))
</script>
