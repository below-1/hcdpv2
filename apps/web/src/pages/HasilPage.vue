<template>
	<q-page class="q-pa-md">
		<div class="text-h5 q-mb-md">Hasil Penilaian Kompetensi</div>

		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>

		<div v-else-if="error" class="text-center text-negative q-pa-xl">
			Gagal memuat hasil penilaian. Silakan coba lagi.
			<br />
			<q-btn flat color="primary" label="Coba Lagi" @click="fetchData" class="q-mt-sm" />
		</div>

		<template v-else>
			<div v-if="hasilList.length === 0" class="text-center text-grey-7 q-pa-xl border-dashed">
				<q-icon name="assessment" size="4rem" color="grey-5" class="q-mb-md" />
				<div class="text-h6 text-grey-8">Belum Ada Hasil Penilaian</div>
				<div class="text-caption">Hasil penilaian akan muncul setelah sesi penilaian difinalisasi oleh Admin.</div>
			</div>

			<div v-else class="q-gutter-y-md">
				<ResultCard v-for="item in hasilList" :key="item.sesiId" :hasil="item" />
			</div>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/api/client'
import type { HasilSesi } from '@hcdp/contract'
import ResultCard from '@/components/asn/ResultCard.vue'

const loading = ref(true)
const error = ref(false)
const hasilList = ref<HasilSesi[]>([])

async function fetchData() {
	loading.value = true
	error.value = false
	try {
		const me = await api.pengguna.me()
		const res = await api.asn.detail(me.id)
		hasilList.value = res.hasil
	} catch (e) {
		console.error('Failed to load ASN results', e)
		error.value = true
	} finally {
		loading.value = false
	}
}

onMounted(fetchData)
</script>
