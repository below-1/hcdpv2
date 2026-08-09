# 017a1 — Kategori Potensi & Box: Domain + Contract

> **Status:** ✅ Done
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Logika murni kategori potensi & box kategorisasi + schema Zod untuk hasil akhir lengkap.

## Implemented Scope

- **Domain (`packages/domain`)**:
  - [enums.ts](file:///home/jorda/hcdpv2/packages/domain/src/enums.ts): `PREDIKAT_KINERJA_ORDER`
    (`Perlu Perbaikan`, `Sesuai Ekspektasi`, `Diatas Ekspektasi`), `normalizePredikatKinerja`
    (mirror `normalizeKategoriNilaiSKP`, tolerates `Di bawah/Di atas Ekspektasi` variants),
    `KATEGORI_POTENSI` + `KategoriPotensi`, `BOX_LABEL` (label Indonesia 1–9).
  - [types.ts](file:///home/jorda/hcdpv2/packages/domain/src/types.ts): `HasilAgregasi` +
    `kategoriPotensi: KategoriPotensi | null` + `box: number | null`.
  - [scoring/agregasi.ts](file:///home/jorda/hcdpv2/packages/domain/src/scoring/agregasi.ts):
    `kategoriPotensiFromSkor` (cut kontinu `<26` / `26–39` / `>39`), `boxKategori`
    (matriks confirmed, normalisasi predikat internal), `aggregatePenilaian` mengisi
    `kategoriPotensi` (box tetap null — butuh predikat dari service).
- **Contract (`packages/contract`)**:
  - [agregasi.ts](file:///home/jorda/hcdpv2/packages/contract/src/agregasi.ts):
    `agregasiResponseSchema` + `kategoriPotensi` (enum nullable) + `box` (1–9 nullable).
  - [rekap.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.ts): `rekapRowSchema` + kedua field.
  - [dashboard.ts](file:///home/jorda/hcdpv2/packages/contract/src/dashboard.ts):
    `distribusiBox: z.array({ box: 1–9, jumlah })`.
  - Tests: `agregasi.test.ts` (enum/range), `rekap.test.ts`, `dashboard.test.ts` (baru).

## Definition of Done

- [x] Domain functions + unit tests (boundary, matrix, null, invalid).
- [x] Contract schemas + tests.
- [x] `bun run check` & `bun run test` pass.
