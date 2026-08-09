# 020 — Sesi Detail: Banner Theme + Filter Penugasan Penilai

> **Status:** ✅ Done

## Goal

Perbaiki `apps/web/src/pages/SesiDetailPage.vue`: banner "Daftar Penugasan Menilai ASN"
tak sesuai tema, dan penilai tak boleh melihat penugasan milik penilai lain.

## Problems

- **Banner (baris 92):** `bg-blue-1 text-primary` — biru muda + teks gold, kontras lemah.
- **Data leak penilai:** `GET /api/sesi/:id` (`apps/api/src/routes/sesi.ts:34-39`) selalu
  `penugasan.listItems(item.id)` → seluruh penugasan sesi tampil, termasuk punya penilai lain.

## Scope

- **Banner** → warna tema: `bg-stone-900 text-primary` (konsisten dgn `bg-stone-900`
  di tab bar PenilaianDetailPage). Icon avatar tetap `color="primary"`.
- **Backend filter** (`sesi.ts:34-39`): bila `c.get('role') === 'penilai'` →
  `penugasan.listItemsByPenilaiInSesi(item.id, c.get('userId'))`; admin tetap
  `listItems(item.id)`. Service `listItemsByPenilaiInSesi` sudah ada
  (`apps/api/src/services/penugasan.ts:57`). Tidak ubah contract schema.

## Implemented Scope

- `apps/web/src/pages/SesiDetailPage.vue` — banner → `bg-stone-900 text-primary`.
- `apps/api/src/routes/sesi.ts` — `GET /api/sesi/:id`: role `penilai` →
  `penugasan.listItemsByPenilaiInSesi(item.id, c.get('userId'))`; admin tetap
  `listItems(item.id)`. Contract schema tak berubah.

## Definition of Done

- [x] Banner memakai warna tema, terbaca.
- [x] Role penilai hanya melihat penugasan miliknya di halaman detail sesi.
- [x] `bun run lint` & `bun run check` pass.
