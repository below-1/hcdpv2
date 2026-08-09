# 026 — Standardize Penilaian Block Components (Uniform Brand Look)

> **Status:** ✅ Done

## Problem

6 block komponen di form penilaian pakai 3 skema visual berbeda + warna hardcoded
yang tidak ikut accent theme:

- Bidang/Manajerial/Diklat/Syarat → neutral (gold/ink) via `BlockSectionHeader` tone=stone
- 360° → identitas teal (`tone="teal"`, border oklch teal, `text-teal-*`)
- Potensi → header inline custom `bg-purple-10`, `color="purple-4"`, `text-purple-2/3`,
  border `#ab47bc` (hardcoded hex), status `text-purple-3`; tidak pakai `BlockSectionHeader`

Bug lain: `BlockDiklat.vue:22` `text-white` di atas card bg default → tak terbaca di light mode.

## Keputusan (hasil clarifikasi)

1. Seragam: semua block tampilan netral brand (gold/ink), tanpa identitas warna per dimensi.
2. Tidak ada purple/hardcoded hex — pakai brand colors.
3. Border: subtle full tint, berbasis `--q-primary` (ikut accent switcher).
4. Status Potensi (≥80) → `positive` standar.
5. Akseptor accent berlaku ke semua (border color-mix ikut `--q-primary`).

## Scope

- `BlockSectionHeader.vue` — hapus `tone` sepenuhnya (bg-card, text-foreground, badge primary,
  caption text-muted, subtotal text-primary).
- `BlockPotensi.vue` — pakai `BlockSectionHeader` (title/subtitle/subtotal dari `averageScore`),
  hapus header purple + badge purple + `#ab47bc`; item badge → primary; status → `positive`;
  hapus `formattedAverage` bila tak terpakai.
- `Block360.vue` — hapus `tone="teal"`, `text-teal-4` → `text-primary`, slider `color="teal-4"` → `primary`, hapus `.border-360`.
- `BlockDiklat.vue` — `text-white` → `text-foreground`; badge `grey-7` → `dark`.
- `app.scss` — shared `.block-card.q-card { border-color: color-mix(in oklch, var(--q-primary) 30%, var(--hcdp-separator)) }`; hapus style scoped per file `.block-card`/`.border-360`/`.border-potensi`.

## Implemented Scope

- `BlockSectionHeader.vue` — `tone` dihapus; selalu `bg-card text-foreground`, badge
  `primary`/`dark`, caption `text-muted`, subtotal `text-primary`.
- `BlockPotensi.vue` — pakai `BlockSectionHeader` (`:subtotal="averageScore"`); header
  purple, badge purple, `text-purple-*`, `#ab47bc` dihapus; item badge → `primary`;
  status ≥80 → `text-positive`; `formattedAverage` tak terpakai dihapus.
- `Block360.vue` — `tone="teal"` dihapus, `text-teal-4` → `text-primary`, slider
  `color="teal-4"` → `primary`, `.border-360` teal dihapus.
- `BlockDiklat.vue` — `text-white` → `text-foreground` (fix light-mode), badge `grey-7` → `dark`.
- `app.scss` — shared `.block-card.q-card` (radius 8px + `border-color: color-mix(in oklch,
  var(--q-primary) 30%, var(--hcdp-separator))`) → ikut accent switcher; hapus style
  scoped `.block-card` di 4 file + `.border-360`/`.border-potensi`.

## Definition of Done

- [x] 6 block seragam brand; `rg 'teal|purple|ab47bc|oklch\(60%' components/penilaian` = 0.
- [x] Potensi pakai `BlockSectionHeader`.
- [x] Border subtle ikut accent theme (`color-mix` + `--q-primary`).
- [x] Bug text-white Diklat diperbaiki.
- [x] `bun run lint` & `bun run check` pass.
