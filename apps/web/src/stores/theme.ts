import { ref } from 'vue'
import { defineStore } from 'pinia'
import { Dark } from 'quasar'

export type AccentKey = 'gold' | 'emerald' | 'sapphire' | 'rose'

export const ACCENT_OPTIONS: { key: AccentKey; label: string; color: string }[] = [
	{ key: 'gold', label: 'Gold', color: '#e0a94b' },
	{ key: 'emerald', label: 'Emerald', color: '#2f9e66' },
	{ key: 'sapphire', label: 'Sapphire', color: '#3f7fd1' },
	{ key: 'rose', label: 'Rose', color: '#c8556e' }
]

const THEME_KEY = 'hcdp.theme'
const ACCENT_KEYS: AccentKey[] = ACCENT_OPTIONS.map((o) => o.key)

interface StoredTheme {
	dark: boolean
	accent: AccentKey
}

function readStored(): StoredTheme {
	try {
		const raw = localStorage.getItem(THEME_KEY)
		if (raw) {
			const parsed = JSON.parse(raw) as Partial<StoredTheme>
			return {
				dark: typeof parsed.dark === 'boolean' ? parsed.dark : true,
				accent: ACCENT_KEYS.includes(parsed.accent as AccentKey) ? (parsed.accent as AccentKey) : 'gold'
			}
		}
	} catch {
		// ignore corrupt storage
	}
	return { dark: true, accent: 'gold' }
}

export const useThemeStore = defineStore('theme', () => {
	const stored = readStored()
	const dark = ref(stored.dark)
	const accent = ref<AccentKey>(stored.accent)

	function persist() {
		localStorage.setItem(THEME_KEY, JSON.stringify({ dark: dark.value, accent: accent.value }))
	}

	function setDark(next: boolean) {
		dark.value = next
		Dark.set(next)
		persist()
	}

	function setAccent(next: AccentKey) {
		accent.value = next
		document.documentElement.setAttribute('data-theme', next)
		persist()
	}

	function init() {
		setDark(dark.value)
		setAccent(accent.value)
	}

	return { dark, accent, setDark, setAccent, init }
})
