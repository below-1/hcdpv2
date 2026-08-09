# 017a2 — Kategori Potensi & Box: API Backend

> **Status:** ✅ Done
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Service API menghasilkan kategori potensi & box; impor menormalkan predikat kinerja ke
vocab kanonik; dashboard menyediakan distribusi box.

## Implemented Scope

- **`services/agregasi.ts`**: `getAgregasiForPenugasan` memanggil `boxKategori(hasil.kategoriPotensi,
  penugasan.asnSnapshot.predikatKinerja)` dan set `hasil.box`.
- **`services/rekap.ts`**: `RekapRow` gain `kategoriPotensi` + `box` (dari agregasi).
- **`services/dashboard.ts`**: `distribusiBox` — iterasi sesi → penugasan `disubmit` →
  agregasi → count per box 1..9 (semua box selalu ada, 0 utk kosong).
- **`services/importAsn.ts`**: `predikatKinerja: normalizePredikatKinerja(col(14))`.
- **Tests**: `agregasi.test.ts` (box dari snapshot + null predikat), `rekap.test.ts`
  (row membawa kedua field), `dashboard.test.ts` (distribusiBox + hitung setelah disubmit),
  `importAsn.test.ts` (normalisasi vocab kanonik, variasi `Di atas/Di bawah`, invalid → null),
  `penilaian-route.test.ts` (GET agregasi return kategoriPotensi + box).

## Definition of Done

- [x] Service + import normalization.
- [x] Unit + route tests hijau (67 pass).
- [x] `bun run lint`, `bun run check`, `bun run test` pass.
