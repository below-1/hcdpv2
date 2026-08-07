<template>
	<q-page class="q-pa-md">
		<div class="row items-center q-gutter-sm q-mb-sm">
			<q-icon :name="icon" size="28px" color="primary" />
			<div>
				<div class="text-h5 text-weight-medium">{{ title }}</div>
				<div class="text-body2 text-grey-7">Rute: <code>{{ path }}</code></div>
			</div>
		</div>
		<q-banner rounded class="q-mt-md">
			<template #avatar>
				<q-icon name="construction" color="warning" />
			</template>
			Halaman ini belum diimplementasikan (stub). Detail layar mengacu pada <code>knowledges/UI-SPEC.md</code>.
		</q-banner>
	</q-page>
</template>

<script setup lang="ts">
defineProps<{
	title: string
	path: string
	icon?: string
}>()
</script>
