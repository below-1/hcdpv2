import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ROLE_PENGGUNA } from '@hcdp/domain'
import type { RolePengguna } from '@hcdp/domain'

const ROLE_KEY = 'hcdp.dev-role'
const USER_ID_KEY = 'hcdp.dev-user-id'
const USER_NAME_KEY = 'hcdp.dev-user-name'
const SESSION_KEY = 'hcdp.session'

function readStoredSession(): boolean {
	return typeof localStorage !== 'undefined' ? localStorage.getItem(SESSION_KEY) === '1' : false
}

function readStoredRole(): RolePengguna {
	const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(ROLE_KEY) : null
	return ROLE_PENGGUNA.includes(stored as RolePengguna) ? (stored as RolePengguna) : 'admin'
}

function readStoredUserId(): string | null {
	return typeof localStorage !== 'undefined' ? localStorage.getItem(USER_ID_KEY) : null
}

function readStoredUserName(): string | null {
	return typeof localStorage !== 'undefined' ? localStorage.getItem(USER_NAME_KEY) : null
}

export const useRoleStore = defineStore('role', () => {
	const role = ref<RolePengguna>(readStoredRole())
	const userId = ref<string | null>(readStoredUserId())
	const userName = ref<string | null>(readStoredUserName())
	const authenticated = ref(readStoredSession())

	function setUser(nextRole: RolePengguna, nextUserId: string | null, nextUserName?: string | null) {
		role.value = nextRole
		userId.value = nextUserId
		userName.value = nextUserName ?? null
		authenticated.value = true

		if (typeof localStorage !== 'undefined') {
			localStorage.setItem(ROLE_KEY, nextRole)
			if (nextUserId) {
				localStorage.setItem(USER_ID_KEY, nextUserId)
			} else {
				localStorage.removeItem(USER_ID_KEY)
			}
			if (nextUserName) {
				localStorage.setItem(USER_NAME_KEY, nextUserName)
			} else {
				localStorage.removeItem(USER_NAME_KEY)
			}
			localStorage.setItem(SESSION_KEY, '1')
		}
	}

	function setRole(next: RolePengguna) {
		setUser(next, null, null)
	}

	function logout() {
		role.value = 'admin'
		userId.value = null
		userName.value = null
		authenticated.value = false

		if (typeof localStorage !== 'undefined') {
			localStorage.removeItem(ROLE_KEY)
			localStorage.removeItem(USER_ID_KEY)
			localStorage.removeItem(USER_NAME_KEY)
			localStorage.removeItem(SESSION_KEY)
		}
	}

	return { role, userId, userName, authenticated, setUser, setRole, logout }
})
