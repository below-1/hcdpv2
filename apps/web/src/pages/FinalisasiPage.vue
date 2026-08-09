<template>
	<q-page class="q-pa-md">
		<div v-if="loading" class="flex flex-center q-pa-xl">
			<q-spinner color="primary" size="3em" />
		</div>

		<div v-else-if="notReadyError" class="text-center q-pa-xl">
			<q-icon name="warning" size="4rem" color="warning" />
			<div class="text-h5 q-mt-md text-grey-8">Sesi Belum Siap Difiinalisasi</div>
			<div class="text-caption text-grey-6 q-mb-md">Finalisasi hanya dapat dilakukan ketika seluruh penugasan penilaian telah disubmit (status: Menunggu Finalisasi).</div>
			<q-btn color="primary" label="Kembali ke Detail Sesi" :to="`/sesi/${route.params.id}`" unelevated />
		</div>

		<template v-else-if="sesi">
			<!-- Header -->
			<div class="row items-center justify-between q-mb-md">
				<div class="row items-center">
					<q-btn flat round icon="arrow_back" :to="`/sesi/${sesi.id}`" class="q-mr-sm" />
					<div>
						<div class="text-h5">Finalisasi Sesi — {{ sesi.nama }}</div>
						<div class="text-caption text-grey-8">Periode: {{ sesi.periode || '-' }}</div>
					</div>
				</div>

				<q-btn
					color="warning"
					text-color="dark"
					icon="gavel"
					label="Finalisasi Sesi Sekarang"
					:loading="finalizing"
					unelevated
					@click="confirmFinalize"
				/>
			</div>

			<q-banner class="bg-info text-white q-mb-lg" rounded>
				Tinjau hasil rekapitulasi penilaian untuk seluruh ASN pada sesi ini sebelum melakukan finalisasi. Setelah difinalisasi, status sesi akan menjadi <strong>Selesai</strong> dan hasil penilaian akan dipublikasikan.
			</q-banner>

			<div class="q-gutter-y-md">
				<ResultSummary
					v-for="item in penugasanList"
					:key="item.id"
					:asn-nama="item.asn.nama"
					:penilai-nama="item.penilai.nama"
					:status="item.status"
				/>
			</div>
		</template>
	</q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from '@/api/client'
import type { SesiDTO, PenugasanListItem } from '@hcdp/contract'
import ResultSummary from '@/components/admin/ResultSummary.vue'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()

const loading = ref(true)
const finalizing = ref(false)
const notReadyError = ref(false)

const sesi = ref<SesiDTO | null>(null)
const penugasanList = ref<PenugasanListItem[]>([])

async function fetchData() {
	loading.value = true
	notReadyError.value = false
	try {
		const id = route.params.id as string
		const res = await api.sesi.detail(id)
		sesi.value = res.sesi
		penugasanList.value = res.penugasan

		if (res.sesi.status !== 'menunggu_finalisasi') {
			notReadyError.value = true
		}
	} catch (e) {
		console.error('Failed to load finalisasi page data', e)
		notReadyError.value = true
	} finally {
		loading.value = false
	}
}

function confirmFinalize() {
	if (!sesi.value) return

	$q.dialog({
		title: 'Konfirmasi Finalisasi Sesi',
		message: `Apakah Anda yakin ingin memfinalisasi sesi "${sesi.value.nama}"? Tindakan ini tidak dapat dibatalkan.`,
		cancel: true,
		persistent: true
	}).onOk(async () => {
		finalizing.value = true
		try {
			await api.sesi.finalize(sesi.value!.id)
			$q.notify({ type: 'positive', message: 'Sesi berhasil difinalisasi' })
			router.push(`/sesi/${sesi.value!.id}`)
		} catch (err) {
			$q.notify({ type: 'negative', message: err instanceof Error ? err.message : 'Gagal memfinalisasi sesi' })
		} finally {
			finalizing.value = false
		}
	})
}

onMounted(fetchData)
</script>
