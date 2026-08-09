# 017a1 — Kategori Potensi & Box: Domain + Contract

> **Status:** ⏳ Todo
> **Parent:** [017-agregasi-lengkap.md](file:///home/jorda/hcdpv2/tickets/017-agregasi-lengkap.md)

## Goal

Logika murni kategori potensi & box kategorisasi + schema Zod untuk hasil akhir lengkap.

## Scope

- **Domain (`packages/domain`)**:
  - [enums.ts](file:///home/jorda/hcdpv2/packages/domain/src/enums.ts): `PREDIKAT_KINERJA_ORDER`
    (`Perlu Perbaikan`, `Sesuai Ekspektasi`, `Diatas Ekspektasi`), tipe terkait, dan
    `normalizePredikatKinerja(value): string | null` (trim/lowercase/spacing, mirror
    `normalizeKategoriNilaiSKP`).
  - [types.ts](file:///home/jorda/hcdpv2/packages/domain/src/types.ts): konstanta
    `KATEGORI_POTENSI` (`Potensial Rendah`, `Potensial Menengah`, `Potensial Tinggi`) + tipe;
    `BOX_LABEL: Record<1|2|...|9, string>` (label Indonesia confirmed); extend `HasilAgregasi`
    dengan `kategoriPotensi: KategoriPotensi | null` dan `box: number | null`.
  - [scoring/agregasi.ts](file:///home/jorda/hcdpv2/packages/domain/src/scoring/agregasi.ts):
    - `aggregatePenilaian` menghitung `kategoriPotensi` dari `final` (rounded).
    - Fungsi murni `kategoriPotensiFromSkor(final: number | null): KategoriPotensi | null`
      (cut kontinu `<26` / `26–39` / `>39`).
    - Fungsi murni `boxKategori(kategori, predikatKinerja): number | null` — matriks
      confirmed; vocab kanonik exact; invalid → `null`.
  - Update [agregasi.test.ts](file:///home/jorda/hcdpv2/packages/domain/src/scoring/agregasi.test.ts)
    (boundary 25/26/39/40, float, null cases, matrix, invalid predikat).

- **Contract (`packages/contract`)**:
  - [agregasi.ts](file:///home/jorda/hcdpv2/packages/contract/src/agregasi.ts):
    `agregasiResponseSchema` + `kategoriPotensi: z.enum(KATEGORI_POTENSI).nullable()`,
    `box: z.number().int().min(1).max(9).nullable()`.
  - [rekap.ts](file:///home/jorda/hcdpv2/packages/contract/src/rekap.ts): `rekapRowSchema`
    + kedua field.
  - [dashboard.ts](file:///home/jorda/hcdpv2/packages/contract/src/dashboard.ts):
    `DashboardResponse` + `distribusiBox: z.array(z.object({ box: z.number().int().min(1).max(9), jumlah: z.number().int().nonnegative() }))`.
  - Update test contract untuk ketiga schema.

## Definition of Done

- [ ] Domain functions + unit tests (boundary, matrix, null, invalid).
- [ ] Contract schemas + tests.
- [ ] `bun run check` & `bun run test` pass.
