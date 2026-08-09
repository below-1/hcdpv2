import { z } from 'zod'
import type { RolePengguna } from '@hcdp/domain'
import {
	apiErrorSchema,
	healthResponseSchema,
	asnListResponseSchema,
	asnDetailResponseSchema,
	jabatanListResponseSchema,
	jabatanAutoResponseSchema,
	kelompokJabatanListResponseSchema,
	kompetensiListResponseSchema,
	standarListResponseSchema,
	standarSchema,
	penggunaMeResponseSchema,
	sesiListResponseSchema,
	sesiDetailResponseSchema,
	sesiRekapResponseSchema,
	penugasanListResponseSchema,
	assessmentContextSchema,
	penilaianPotensiSchema,
	penilaianPotensiResponseSchema,
	noContentSchema,
	submitResponseSchema,
	dashboardResponseSchema,
	importResponseSchema,
	jabatanSchema,
	kelompokJabatanSchema,
	penggunaListResponseSchema,
	switcherAccountListResponseSchema,
	penugasanListItemSchema,
	sesiSchema,
	asnSchema,
	agregasiResponseSchema,
	type SavePenilaian,
	type JabatanCreate,
	type JabatanUpdate,
	type KelompokJabatanCreate,
	type KelompokJabatanUpdate,
	type KelompokKompetensiDefault,
	type StandarCreate,
	type StandarUpdate,
	type SesiCreate,
	type SesiUpdate,
	type UpdateSesiBobotInput,
	type AsnUpdateDTO,
	type PenugasanCreate,
	type PenugasanUpdate
} from '@hcdp/contract'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

const API_LATENCY_MS = Number(import.meta.env.VITE_API_LATENCY_MS ?? 0)

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

async function applyLatencyMock(): Promise<void> {
	if (API_LATENCY_MS > 0) {
		await sleep(API_LATENCY_MS + Math.random() * 400)
	}
}

export class ApiError extends Error {
	constructor(
		public code: string,
		message: string,
		public details?: unknown
	) {
		super(message)
		this.name = 'ApiError'
	}
}

export class ContractError extends Error {
	constructor(
		message: string,
		public response: unknown
	) {
		super(message)
		this.name = 'ContractError'
	}
}

async function request<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}, role?: RolePengguna): Promise<T> {
	await applyLatencyMock()
	const headers = new Headers(init.headers)
	const effectiveRole = role ?? (typeof localStorage !== 'undefined' ? localStorage.getItem('hcdp.dev-role') as RolePengguna : null) ?? 'admin'
	headers.set('X-Dev-Role', effectiveRole)
	const userId = typeof localStorage !== 'undefined' ? localStorage.getItem('hcdp.dev-user-id') : null
	if (userId) {
		headers.set('X-Dev-User-Id', userId)
	}
	if (init.body !== undefined && !headers.has('Content-Type') && !(init.body instanceof FormData)) {
		headers.set('Content-Type', 'application/json')
	}

	let res: Response
	try {
		res = await fetch(`${API_URL}${path}`, { ...init, headers })
	} catch (err) {
		throw new ApiError('NETWORK', `Network error calling ${path}`, err)
	}

	const text = await res.text()
	const json = text.length > 0 ? safeJson(text) : undefined

	if (!res.ok) {
		const parsed = apiErrorSchema.safeParse(json)
		if (parsed.success) {
			throw new ApiError(parsed.data.error.code, parsed.data.error.message, parsed.data.error.details)
		}
		throw new ApiError('HTTP', `HTTP ${res.status} from ${path}`, json)
	}

	const validated = schema.safeParse(json)
	if (!validated.success) {
		throw new ContractError(`Contract validation failed for ${path}`, validated.error.issues)
	}
	return validated.data
}

function safeJson(text: string): unknown {
	try {
		return JSON.parse(text)
	} catch {
		return text
	}
}

export const api = {
	health: (role?: RolePengguna) => request('/api/health', healthResponseSchema, {}, role),
	pengguna: {
		me: (role?: RolePengguna) => request('/api/pengguna/me', penggunaMeResponseSchema, {}, role),
		list: (params: { role?: RolePengguna } = {}, role?: RolePengguna) => {
			const query = params.role ? `?role=${params.role}` : ''
			return request(`/api/pengguna${query}`, penggunaListResponseSchema, {}, role)
		},
		switcher: (role?: RolePengguna) => request('/api/pengguna/switcher', switcherAccountListResponseSchema, {}, role)
	},
	dashboard: (role?: RolePengguna) => request('/api/dashboard', dashboardResponseSchema, {}, role),
	asn: {
		list: (params: { q?: string; jabatanId?: string; page?: number; pageSize?: number } = {}, role?: RolePengguna) => {
			const qs = new URLSearchParams()
			for (const [k, v] of Object.entries(params)) {
				if (v !== undefined && v !== '') qs.set(k, String(v))
			}
			const query = qs.toString()
			return request(`/api/asn${query ? `?${query}` : ''}`, asnListResponseSchema, {}, role)
		},
		detail: (id: string, role?: RolePengguna) => request(`/api/asn/${id}`, asnDetailResponseSchema, {}, role),
		update: (id: string, payload: AsnUpdateDTO, role?: RolePengguna) =>
			request(`/api/asn/${id}`, asnSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		import: (file: File, role?: RolePengguna) => {
			const body = new FormData()
			body.append('file', file)
			return request('/api/asn/import', importResponseSchema, { method: 'POST', body }, role)
		}
	},
	jabatan: {
		list: (role?: RolePengguna) => request('/api/jabatan', jabatanListResponseSchema, {}, role),
		auto: (role?: RolePengguna) => request('/api/jabatan/auto', jabatanAutoResponseSchema, {}, role),
		detail: (id: string, role?: RolePengguna) => request(`/api/jabatan/${id}`, jabatanSchema, {}, role),
		create: (payload: JabatanCreate, role?: RolePengguna) =>
			request('/api/jabatan', jabatanSchema, { method: 'POST', body: JSON.stringify(payload) }, role),
		update: (id: string, payload: JabatanUpdate, role?: RolePengguna) =>
			request(`/api/jabatan/${id}`, jabatanSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role)
	},
	kelompokJabatan: {
		list: (role?: RolePengguna) => request('/api/kelompok-jabatan', kelompokJabatanListResponseSchema, {}, role),
		detail: (id: string, role?: RolePengguna) => request(`/api/kelompok-jabatan/${id}`, kelompokJabatanSchema, {}, role),
		create: (payload: KelompokJabatanCreate, role?: RolePengguna) =>
			request('/api/kelompok-jabatan', kelompokJabatanSchema, { method: 'POST', body: JSON.stringify(payload) }, role),
		update: (id: string, payload: KelompokJabatanUpdate, role?: RolePengguna) =>
			request(`/api/kelompok-jabatan/${id}`, kelompokJabatanSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		delete: (id: string, role?: RolePengguna) =>
			request(`/api/kelompok-jabatan/${id}`, noContentSchema, { method: 'DELETE' }, role),
		setDefaultKompetensi: (id: string, kompetensi: KelompokKompetensiDefault[], role?: RolePengguna) =>
			request(`/api/kelompok-jabatan/${id}/kompetensi-default`, kelompokJabatanSchema, { method: 'PUT', body: JSON.stringify({ kompetensi }) }, role)
	},
	kompetensi: {
		list: (role?: RolePengguna) => request('/api/kompetensi', kompetensiListResponseSchema, {}, role)
	},
	standar: {
		list: (params: { jabatanId?: string } = {}, role?: RolePengguna) => {
			const query = params.jabatanId ? `?jabatanId=${params.jabatanId}` : ''
			return request(`/api/standar${query}`, standarListResponseSchema, {}, role)
		},
		detail: (id: string, role?: RolePengguna) => request(`/api/standar/${id}`, standarSchema, {}, role),
		create: (payload: StandarCreate, role?: RolePengguna) =>
			request('/api/standar', standarSchema, { method: 'POST', body: JSON.stringify(payload) }, role),
		update: (id: string, payload: StandarUpdate, role?: RolePengguna) =>
			request(`/api/standar/${id}`, standarSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		activate: (id: string, role?: RolePengguna) => request(`/api/standar/${id}/aktivasi`, standarSchema, { method: 'POST' }, role)
	},
	sesi: {
		list: (role?: RolePengguna) => request('/api/sesi', sesiListResponseSchema, {}, role),
		detail: (id: string, role?: RolePengguna) => request(`/api/sesi/${id}`, sesiDetailResponseSchema, {}, role),
		create: (payload: SesiCreate, role?: RolePengguna) =>
			request('/api/sesi', sesiSchema, { method: 'POST', body: JSON.stringify(payload) }, role),
		update: (id: string, payload: SesiUpdate, role?: RolePengguna) =>
			request(`/api/sesi/${id}`, sesiSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		updateBobot: (id: string, payload: UpdateSesiBobotInput, role?: RolePengguna) =>
			request(`/api/sesi/${id}/bobot`, sesiSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		finalize: (id: string, role?: RolePengguna) =>
			request(`/api/sesi/${id}/finalisasi`, sesiSchema, { method: 'POST' }, role),
		rekap: (id: string, role?: RolePengguna) => request(`/api/sesi/${id}/rekap`, sesiRekapResponseSchema, {}, role),
		importPotensi: (sesiId: string, csvText: string, role?: RolePengguna) =>
			request(`/api/sesi/${sesiId}/potensi/import`, z.object({ importedCount: z.number(), errors: z.array(z.string()) }), { method: 'POST', body: csvText, headers: { 'Content-Type': 'text/csv' } }, role),
		exportPotensiUrl: (sesiId: string) => `${API_URL}/api/sesi/${sesiId}/potensi/export`
	},
	penugasan: {
		list: (sesiId: string, role?: RolePengguna) => request(`/api/sesi/${sesiId}/penugasan`, penugasanListResponseSchema, {}, role),
		create: (sesiId: string, payload: PenugasanCreate, role?: RolePengguna) =>
			request(`/api/sesi/${sesiId}/penugasan`, penugasanListItemSchema, { method: 'POST', body: JSON.stringify(payload) }, role),
		update: (id: string, payload: PenugasanUpdate, role?: RolePengguna) =>
			request(`/api/penugasan/${id}`, penugasanListItemSchema, { method: 'PATCH', body: JSON.stringify(payload) }, role),
		delete: (id: string, role?: RolePengguna) =>
			request(`/api/penugasan/${id}`, noContentSchema, { method: 'DELETE' }, role)
	},
	penilaian: {
		context: (penugasanId: string, role?: RolePengguna) => request(`/api/penugasan/${penugasanId}/penilaian`, assessmentContextSchema, {}, role),
		agregasi: (penugasanId: string, role?: RolePengguna) => request(`/api/penugasan/${penugasanId}/agregasi`, agregasiResponseSchema, {}, role),
		save: (penugasanId: string, payload: SavePenilaian, role?: RolePengguna) =>
			request(`/api/penugasan/${penugasanId}/penilaian`, assessmentContextSchema, { method: 'PUT', body: JSON.stringify(payload) }, role),
		submit: (penugasanId: string, role?: RolePengguna) =>
			request(`/api/penugasan/${penugasanId}/submit`, submitResponseSchema, { method: 'POST' }, role),
		getPotensi: (penugasanId: string, role?: RolePengguna) =>
			request(`/api/penugasan/${penugasanId}/potensi`, penilaianPotensiResponseSchema, {}, role),
		savePotensi: (penugasanId: string, payload: { items: Record<string, number> }, role?: RolePengguna) =>
			request(`/api/penugasan/${penugasanId}/potensi`, penilaianPotensiSchema, { method: 'PUT', body: JSON.stringify(payload) }, role)
	}
}
