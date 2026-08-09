# 017a2 — Kategori Potensi & Box: API Backend

> **Status:** ⏳ Todo
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Service API menghasilkan kategori potensi & box; impor menormalkan predikat kinerja ke
vocab kanonik; dashboard menyediakan distribusi box.

## Scope

- **`services/agregasi.ts`**: `getAgregasiForPenugasan` — `aggregatePenilaian` mengisi
  `kategoriPotensi`; service mengisi `box` via `boxKategori(kategoriPotensi,
  penugasan.snapshotAsn.predikatKinerja)`.
- **`services/rekap.ts`**: `RekapRow` gain `kategoriPotensi` + `box` (dari agregasi +
  snapshot), selain `skorAkhir` yang ada.
- **`services/dashboard.ts`**: hitung `distribusiBox` — iterasi sesi → penugasan
  `disubmit` → agregasi → box → count per 1..9; sertakan semua box (0 untuk kosong).
- **`services/importAsn.ts`**: `predikatKinerja: normalizePredikatKinerja(col(14))`
  (ganti `col(14) || null`). Seed sudah kanonik — tak perlu ubah.
- **Tests**: update `agregasi.test.ts`, `rekap.test.ts`, `dashboard.test.ts`,
  `importAsn.test.ts`; extend `e2e.test.ts` untuk field baru.

## Definition of Done

- [ ] Service + import normalization.
- [ ] Unit + e2e tests hijau.
- [ ] `bun run lint`, `bun run check`, `bun run test` pass.
