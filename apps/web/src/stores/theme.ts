import { ref } from 'vue'
import { defineStore } from 'pinia'
import { Dark } from 'quasar'

const THEME_KEY = 'hcdp.theme'

function readStoredDark(): boolean {
	try {
		const raw = localStorage.getItem(THEME_KEY)
		if (raw) {
			const parsed = JSON.parse(raw) as { dark?: unknown }
			if (typeof parsed.dark === 'boolean') return parsed.dark
		}
	} catch {
		// ignore corrupt storage
	}
	return true
}

export const useThemeStore = defineStore('theme', () => {
	const dark = ref(readStoredDark())

	function setDark(next: boolean) {
		dark.value = next
		Dark.set(next)
		localStorage.setItem(THEME_KEY, JSON.stringify({ dark: next }))
	}

	function init() {
		Dark.set(dark.value)
	}

	return { dark, setDark, init }
})
