<template>
  <q-card flat bordered class="q-mb-md header-card sticky-header">
    <q-card-section class="q-pa-md row items-center justify-between">
      <div class="row items-center q-gutter-x-sm wrap">
        <q-btn flat round icon="arrow_back" :to="`/sesi/${sesiId}/nilai`" class="q-mr-xs" />
        <div>
          <div class="row items-center q-gutter-x-sm wrap">
            <span class="text-h6 text-weight-bold">{{ asn.nama }}</span>
            <q-chip dense size="sm" outline color="primary" class="q-hide-below-sm">NIP: {{ asn.nip }}</q-chip>
            <q-badge :color="statusColor(penugasanStatus)" class="text-caption">
              Status: {{ penugasanStatus }}
            </q-badge>
          </div>
          <div class="text-caption text-subtle q-mt-xs q-hide-below-sm">
            Jabatan: {{ asn.jabatanNama || '-' }}
          </div>
        </div>
      </div>

      <!-- Action & Summary -->
      <div class="row items-center q-gutter-x-sm wrap">
        <div class="text-right q-mr-md q-hide-below-sm" v-if="overallTotal !== null">
          <div class="text-caption text-subtle">Skor Rata-Rata</div>
          <div class="text-h6 text-weight-bold text-primary">{{ overallTotal }}</div>
        </div>

        <q-btn flat round dense color="primary" icon="chevron_left" :disable="navIndex <= 0" @click="emit('go-nav', -1)">
          <q-tooltip>ASN sebelumnya</q-tooltip>
        </q-btn>
        <q-btn flat round dense color="primary" icon="chevron_right" :disable="navIndex === -1 || navIndex >= assessableIdsLength - 1" @click="emit('go-nav', 1)">
          <q-tooltip>ASN berikutnya</q-tooltip>
        </q-btn>
        <q-chip v-if="isDirty" color="warning" text-color="dark" dense size="sm" icon="edit">
          Ada perubahan draf
        </q-chip>
        <q-btn
          v-if="penugasanStatus !== 'disubmit'"
          color="dark"
          text-color="white"
          icon="save"
          label="Simpan Draf"
          :loading="saving"
          @click="emit('save-draft')"
        />
        <q-btn
          v-if="penugasanStatus !== 'disubmit'"
          color="primary"
          text-color="dark"
          icon="send"
          :label="$q.screen.lt.sm ? 'Submit' : 'Submit Penilaian'"
          :loading="submitting"
          @click="emit('confirm-submit')"
        />
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'

interface Props {
  sesiId: string
  asn: {
    nama: string
    nip: string
    jabatanNama?: string | null
  }
  penugasanStatus: string
  overallTotal: number | null
  navIndex: number
  assessableIdsLength: number
  isDirty: boolean
  saving: boolean
  submitting: boolean
}

defineProps<Props>()

const $q = useQuasar()

const emit = defineEmits<{
  (e: 'go-nav', dir: -1 | 1): void
  (e: 'save-draft'): void
  (e: 'confirm-submit'): void
}>()

function statusColor(status: string): string {
  switch (status) {
    case 'disubmit': return 'positive'
    case 'reopened': return 'warning'
    default: return 'grey-7'
  }
}
</script>

<style scoped>
.header-card {
  border-radius: 8px;
}
.sticky-header {
  position: sticky;
  top: 50px;
  z-index: 90;
}
</style>
