<template>
	<q-page class="q-pa-md">
		<div class="row items-center q-mb-md">
			<q-btn flat round icon="arrow_back" @click="$router.back()" class="q-mr-sm" />
			<div class="text-h5">Impor Data ASN</div>
		</div>

		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
			<div class="q-mt-md text-grey-8">Memproses file...</div>
		</div>

		<template v-else>
			<ImportDropzone v-if="!result" @file="onFileSelect" />
			<ImportPreview v-else :data="result" @done="onDone" />
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { ImportResponse } from '@hcdp/contract'
import ImportDropzone from '@/components/admin/ImportDropzone.vue'
import ImportPreview from '@/components/admin/ImportPreview.vue'

const router = useRouter()
const $q = useQuasar()

const loading = ref(false)
const result = ref<ImportResponse | null>(null)

async function onFileSelect(file: File) {
	loading.value = true
	try {
		result.value = await api.asn.import(file)
	} catch (err) {
		$q.notify({
			type: 'negative',
			message: err instanceof Error ? err.message : 'Gagal mengimpor file'
		})
	} finally {
		loading.value = false
	}
}

function onDone() {
	router.push('/asn')
}
</script>
