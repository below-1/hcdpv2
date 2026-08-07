# 006c — ASN View (`/hasil`, `/asn/[id]`)

> **Status:** ✅ Done

## Initial state

- Admin screens exist (006b); penilaian lifecycle + result gating exist (004c).

## Goal

Implement the **ASN** experience: view own data & finalized results only (UI-SPEC U2.12 + U2.3-as-ASN, decision #11).

## Shared conventions (resolved)

- **Result visibility:** server returns results only for finalized sessions (else `NOT_FOUND`, enforced in 004c). The UI hides non-finalized sessions and never renders a result the server rejects.
- **"Predikat akhir"** (cross-dimension aggregation) is not implemented — show "predikat akhir menyusul" placeholder everywhere a final predicate would appear.

## Definition of done

- [x] **`/hasil` (U2.12)** — list of the current ASN's **finalized** sessions; per-session detail with per-dimension summary:
  - [x] Bidang: label summary (Diatas/Sesuai/Dibawah counts) + dimension subtotal.
  - [x] Manajerial & 360: subtotal (`nilaiKonversi` sum per kompetensi).
  - [x] Diklat & Syarat: subtotal.
  - [x] Placeholder "predikat akhir menyusul".
- [x] **"Profil Saya" → `/asn/[id]`** (U2.3-as-ASN) — read-only profile (pangkat, golongan, jenis jabatan, pendidikan terakhir, bidang keilmuan, unit, diklat per jenis, pengalaman, kategoriNilaiSKP, predikat kinerja) + jabatan history tab + Hasil tab (finalized sessions).
- [x] Access: the `asn` role sees only these routes (nav per role matrix, SPEC §7); `admin` sees the same detail screen with full data.
- [x] Empty state when no finalized results; loading + error states.

## Files

> Stack (ticket 005): Vue 3 + Quasar 2. Result screens use `QCard`/`QList` summaries, `QBadge` labels, `QTabs` (profile/history/result), `QSkeleton`, `QEmptyState`-style empty states.

- `src/pages/asn/HasilPage.vue` (`/hasil`)
- `src/pages/asn/ProfilPage.vue` (or reuse `AsnDetailPage.vue` gated by role)
- `src/components/asn/ResultCard.vue`, `DimensionSummary.vue`
- extend `src/api/client.ts` with the results endpoints + contract validation.

## Acceptance tests

- Non-finalized session: API returns 404 → UI shows nothing / "belum ada hasil".
- Finalized session renders all five dimension subtotals + placeholder; `bun run check` + `bun run build` pass.
