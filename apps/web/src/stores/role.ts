import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ROLE_PENGGUNA } from '@hcdp/domain'
import type { RolePengguna } from '@hcdp/domain'

const STORAGE_KEY = 'hcdp.dev-role'

function readStoredRole(): RolePengguna {
	const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
	return ROLE_PENGGUNA.includes(stored as RolePengguna) ? (stored as RolePengguna) : 'admin'
}

export const useRoleStore = defineStore('role', () => {
	const role = ref<RolePengguna>(readStoredRole())

	function setRole(next: RolePengguna) {
		role.value = next
		if (typeof localStorage !== 'undefined') {
			localStorage.setItem(STORAGE_KEY, next)
		}
	}

	return { role, setRole }
})
