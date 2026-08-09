<template>
  <q-dialog v-model="model">
    <q-card style="min-width: 350px;">
      <q-card-section class="row items-center">
        <q-avatar icon="help_outline" color="primary" text-color="dark" />
        <span class="q-ml-sm text-subtitle1 text-weight-bold">Konfirmasi Submit Penilaian</span>
      </q-card-section>

      <q-card-section class="q-pt-none text-body2 text-grey-5">
        Apakah Anda yakin ingin menyelesaikan dan mengirimkan penilaian ini?
        Setelah disubmit, form akan terkunci dan tidak dapat diubah kembali kecuali dibuka oleh Admin.
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn flat label="Batal" v-close-popup />
        <q-btn color="primary" text-color="dark" label="Ya, Submit Sekarang" @click="emit('submit')" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
const model = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  (e: 'submit'): void
}>()
</script>
