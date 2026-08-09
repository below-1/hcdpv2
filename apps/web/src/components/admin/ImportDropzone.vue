<template>
	<q-card flat bordered class="q-pa-lg text-center cursor-pointer" @click="triggerFileSelect" @dragover.prevent="drag = true" @dragleave.prevent="drag = false" @drop.prevent="onDrop" :class="{ 'bg-primary text-white': drag, 'bg-card-muted': !drag }">
		<q-icon name="cloud_upload" size="4rem" :color="drag ? 'white' : 'primary'" />
		<div class="text-h6 q-mt-md">Tarik dan lepas file TSV/CSV di sini</div>
		<div class="text-caption q-mb-md">Atau klik untuk memilih file</div>
		<q-btn color="primary" label="Pilih File" unelevated />
		<input type="file" ref="fileInput" class="hidden" accept=".tsv,.csv" @change="onFileChange" />
	</q-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
	(e: 'file', file: File): void
}>()

const drag = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function triggerFileSelect() {
	fileInput.value?.click()
}

function onFileChange(event: Event) {
	const target = event.target as HTMLInputElement
	if (target.files && target.files.length > 0) {
		const file = target.files[0]
		if (file) emit('file', file)
		target.value = ''
	}
}

function onDrop(event: DragEvent) {
	drag.value = false
	if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
		const file = event.dataTransfer.files[0]
		if (file) emit('file', file)
	}
}
</script>
