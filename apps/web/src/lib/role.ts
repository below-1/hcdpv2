import type { RolePengguna } from '@hcdp/domain'

export function roleLabel(r: RolePengguna): string {
	return { admin: 'Admin', penilai: 'Penilai', asn: 'ASN' }[r] ?? r
}

export function roleBadgeColor(r: RolePengguna): string {
	return { admin: 'negative', penilai: 'primary', asn: 'positive' }[r] ?? 'grey'
}

export function roleIcon(r: RolePengguna): string {
	return { admin: 'admin_panel_settings', penilai: 'rate_review', asn: 'badge' }[r] ?? 'person'
}

export const ROLE_DESCRIPTION: Record<RolePengguna, string> = {
	admin: 'Mengelola data, standar, dan sesi penilaian',
	penilai: 'Menilai kompetensi ASN dalam sesi yang ditugaskan',
	asn: 'Melihat hasil penilaian dan profil kompetensi'
}
