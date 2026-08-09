<template>
	<q-card flat bordered class="q-mb-md">
		<q-card-section class="row items-center justify-between q-pb-xs">
			<div>
				<div class="text-subtitle1 text-weight-bold">{{ title }}</div>
				<div v-if="hint" class="text-caption text-grey-7">{{ hint }}</div>
			</div>
			<q-btn
				color="primary"
				outline
				size="sm"
				icon="add"
				:label="buttonLabel || 'Tambah Item'"
				:disable="isAdding"
				@click="startAdd"
			/>
		</q-card-section>

		<q-card-section class="q-pt-sm">
			<!-- Inline Add Input Row -->
			<div v-if="isAdding" class="row items-center q-col-gutter-xs q-mb-md q-pa-xs rounded-borders" :class="$q.dark.isActive ? 'bg-grey-9' : 'bg-blue-1'">
				<div class="col">
					<q-input
						ref="addInputRef"
						v-model="newTitle"
						dense
						outlined
						placeholder="Ketik item..."
						@keyup.enter="commitAdd"
						@keyup.esc="cancelAdd"
					/>
				</div>
				<div class="col-auto row q-gutter-x-xs">
					<q-btn flat round dense color="positive" icon="check" @click="commitAdd">
						<q-tooltip>Simpan</q-tooltip>
					</q-btn>
					<q-btn flat round dense color="grey-6" icon="close" @click="cancelAdd">
						<q-tooltip>Batal</q-tooltip>
					</q-btn>
				</div>
			</div>

			<!-- List of Items -->
			<div v-if="modelValue.length === 0 && !isAdding" class="text-caption text-grey-6 italic q-py-sm">
				Belum ada data {{ title.toLowerCase() }}. Klik <strong>+ {{ buttonLabel || 'Tambah Item' }}</strong> di atas untuk menambahkan.
			</div>

			<q-list v-else separator bordered rounded :class="$q.dark.isActive ? 'bg-grey-9' : 'bg-white'">
				<q-item v-for="(item, index) in modelValue" :key="index" class="items-center">
					<!-- Inline Edit State -->
					<template v-if="editingIndex === index">
						<q-item-section>
							<q-input
								ref="editInputRef"
								v-model="editingTitle"
								dense
								outlined
								autofocus
								placeholder="Edit nama diklat..."
								@keyup.enter="commitEdit(index)"
								@keyup.esc="cancelEdit"
							/>
						</q-item-section>
						<q-item-section side class="row q-gutter-x-xs">
							<q-btn flat round dense color="positive" icon="check" @click="commitEdit(index)">
								<q-tooltip>Simpan</q-tooltip>
							</q-btn>
							<q-btn flat round dense color="grey-6" icon="close" @click="cancelEdit">
								<q-tooltip>Batal</q-tooltip>
							</q-btn>
						</q-item-section>
					</template>

					<!-- Regular Row View State -->
					<template v-else>
						<q-item-section side>
							<q-chip dense size="sm" :color="chipColor || 'primary'" text-color="white" class="text-weight-bold">
								#{{ index + 1 }}
							</q-chip>
						</q-item-section>

						<q-item-section class="text-body2 text-weight-medium">
							{{ item }}
						</q-item-section>

						<q-item-section side class="row q-gutter-x-xs">
							<q-btn flat round size="sm" color="warning" icon="edit" @click="startEdit(index, item)">
								<q-tooltip>Edit Item</q-tooltip>
							</q-btn>
							<q-btn flat round size="sm" color="negative" icon="delete" @click="deleteItem(index)">
								<q-tooltip>Hapus Item</q-tooltip>
							</q-btn>
						</q-item-section>
					</template>
				</q-item>
			</q-list>
		</q-card-section>
	</q-card>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { QInput } from 'quasar'

const props = defineProps<{
	title: string
	hint?: string
	buttonLabel?: string
	modelValue: string[]
	chipColor?: string
}>()

const emit = defineEmits<{
	(e: 'update:modelValue', value: string[]): void
}>()

// Add State
const isAdding = ref(false)
const newTitle = ref('')
const addInputRef = ref<QInput | null>(null)

function startAdd() {
	isAdding.value = true
	newTitle.value = ''
	nextTick(() => {
		addInputRef.value?.focus()
	})
}

function commitAdd() {
	const trimmed = newTitle.value.trim()
	if (trimmed) {
		const updated = [...props.modelValue, trimmed]
		emit('update:modelValue', updated)
	}
	isAdding.value = false
	newTitle.value = ''
}

function cancelAdd() {
	isAdding.value = false
	newTitle.value = ''
}

// Edit State
const editingIndex = ref<number | null>(null)
const editingTitle = ref('')
const editInputRef = ref<QInput[] | QInput | null>(null)

function startEdit(index: number, currentTitle: string) {
	editingIndex.value = index
	editingTitle.value = currentTitle
	nextTick(() => {
		if (Array.isArray(editInputRef.value)) {
			editInputRef.value[0]?.focus()
		} else {
			editInputRef.value?.focus()
		}
	})
}

function commitEdit(index: number) {
	const trimmed = editingTitle.value.trim()
	if (trimmed) {
		const updated = [...props.modelValue]
		updated[index] = trimmed
		emit('update:modelValue', updated)
	}
	editingIndex.value = null
	editingTitle.value = ''
}

function cancelEdit() {
	editingIndex.value = null
	editingTitle.value = ''
}

// Delete State
function deleteItem(index: number) {
	const updated = props.modelValue.filter((_, i) => i !== index)
	emit('update:modelValue', updated)
}
</script>
