# 002 — `@hcdp/domain` (Types, Enums, Scoring Logic)

> **Status:** ✅ Done (implemented in `e837cba`)

## Initial state

- No shared types/logic exist; SPEC §5 (data model) and §5.12.3 (numeric scores, two-step pattern) are only prose + `knowledges/scoring-examples/*.txt`.
- The monorepo structure + `tsconfig.base.json` already exist (ticket 001).

## Goal

Create `packages/domain` (`@hcdp/domain`), consumed as **source** (raw `.ts` exports, no build step), containing:

1. **Entity types** — mirroring SPEC §5: KelompokJabatan, Jabatan, Standar (+ Diklat/Syarat), Kompetensi, ASN, Sesi, Penugasan, Penilaian Kompetensi/Diklat/Syarat, Pengguna.
2. **Domain enums & constants** — `kategori` (`bidang`/`manajerial`/`360`), diklat `jenis`, syarat `item`, `label`, `skalaNilai`, `kategoriNilaiSKP` ordering (`Kurang < Cukup < Baik < Sangat Baik`), `tingkatKepentingan`.
3. **Pure scoring logic** per dimension (decisions #27–#30) — used by the frontend for live label preview AND by the backend for authoritative recompute.

Code is the **source of truth** for conversion tables; `knowledges/` is documentation that follows the code.

## Shared conventions (resolved)

- **Test runner:** `bun test` (built-in). Tests colocated as `src/**/*.test.ts`.
- **Raw-TS consumption:** `package.json` exports the raw source: `"exports": { ".": { "types": "./src/index.ts", "default": "./src/index.ts" } }`. Consumers (api/web) add `"@hcdp/domain": "workspace:*"`.
- **Bidang `skor`** is a `LevelBidang` (`KURANG`/`CUKUP`/`BAIK`/`BAIK SEKALI`), not numeric.
- **`kategoriNilaiSKP` order:** `Kurang < Cukup < Baik < Sangat Baik`.
- **Golongan rank order** (for `pangkat` auto): derived from `golonganRuang` (`I a–d`, `II a–d`, `III a–d`, `IV a–d`); unknown → `something wrong`.
- **Pendidikan rank order** (for `jenjangPendidikan` auto): `SLTA/SMA < D1 < D2 < D3 < S1/D4 < S2 < S3`; values normalized; unknown → `something wrong`.
- **`predikatSKP` auto:** compare `kategoriNilaiSKP` (ASN) vs standar value using the fixed order.

## Definition of done

- [x] `src/enums.ts`: all enums + the `kategoriNilaiSKP` ordering.
- [x] `src/types.ts`: entity types per §5 (including `skor`/`label`/`nilaiKonversi` fields, `skalaNilai`).
- [x] `src/scoring/`:
  - [x] `bidang.ts` — `compareBidang(nilaiASN, levelWajib) → label` (asymmetric tiers `Diatas/Sesuai/Dibawah -1/-2/-3`) + conversion `3/2.5/2/1.5/1/0` (incl. `something wrong` → 0).
  - [x] `manajerial.ts` — compare vs `nilaiStandard` → `Diatas/Sesuai/Dibawah` + `4/3/1`, `something wrong` → 0. Also used for 360.
  - [x] `diklat.ts` — manual label → number conversion: `Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`, `something wrong→1`, `empty→0`.
  - [x] `syarat.ts` — per item: Pengalaman/Bidang Ilmu `25/15/5`; Pangkat `30/20/10`; Jenjang Pendidikan `20/15/10`; Predikat SKP auto `30/20/10`; `something wrong`/empty standard → lowest value. Plus rank helpers `rankGolonganRuang`, `rankPendidikan`, `comparePangkat`, `compareJenjang`, `comparePredikatSKP`.
- [x] `src/index.ts` re-exports all public modules.
- [x] `package.json` has `"exports"` → `./src/index.ts` and scripts `"check": "tsc --noEmit"`, `"test": "bun test"`.
- [x] `tsconfig.json` replaces `"files": []` with `"include": ["src"]`.
- [x] Unit tests assert the worked examples from §5.12.3: Bidang **15**, Manajerial **20**, 360 **20**, Diklat **7** & **6**, Syarat **120** & **40**.
- [x] `bun run check` (tsc) + `bun run test` pass.

## Files

- `packages/domain/package.json` — add `exports` + scripts.
- `packages/domain/tsconfig.json` — `"include": ["src"]`.
- `src/enums.ts` — `KategoriKompetensi` (`bidang`/`manajerial`/`360`), `Dimensi` (5), `JenisDiklat` (`teknis`/`manajerial`/`fungsional`), `ItemSyarat` (5), `LevelBidang` + `LEVEL_BIDANG_ORDER`, `LabelBidang` (`Diatas Standar`/`Sesuai Standar`/`Dibawah Standar -1/-2/-3`), `LabelManajerial` (`Diatas/Sesuai/Dibawah Standar`), `SkalaDiklat` (`Sesuai`/`Relevan`/`Tidak Sesuai`/`something wrong`/`empty`), `SkalaSyarat` (per-item unions), `KategoriNilaiSKP` + order, `TingkatKepentingan` (`Penting`/`Mutlak`), `RolePengguna`, `StatusSesi`, `StatusPenugasan`, `StatusImportBatch`.
- `src/types.ts` — entity types for: KelompokJabatan, KelompokKompetensi, Jabatan, Standar, StandarDiklat, StandarSyarat, Kompetensi, StandarKompetensi, StandarKompetensiOverride, ASN, ImportBatch, Sesi, Penugasan, PenilaianKompetensi, PenilaianDiklat, PenilaianSyarat, Pengguna.
- `src/scoring/bidang.ts`
- `src/scoring/manajerial.ts`
- `src/scoring/diklat.ts`
- `src/scoring/syarat.ts`
- `src/scoring/*.test.ts` — assert the worked examples.
- `src/index.ts`

## Acceptance tests

- `bidang.test.ts` — the 8-row example from `knowledges/scoring-examples/bidang.txt` sums to **15** (incl. override `Sesuai→Diatas` = 3 and `something wrong` = 0); `compareBidang` maps every level pair to the correct label; `bidangNilai` maps `Dibawah Standar -3` → 1 and `something wrong` → 0.
- `manajerial.test.ts` — the 8-row example sums to **20** (incl. override and `something wrong` → 0); decimal compare boundary (equal → `Sesuai Standar`).
- `360.test.ts` — same expectations as Manajerial (shared logic, separate entry) sums to **20**.
- `diklat.test.ts` — Example A sums to **7** (`Sesuai` 4 + `Relevan` 3 + `empty` 0); Example B sums to **6** (`something wrong` → 1); `empty` and `something wrong` convert correctly.
- `syarat.test.ts` — Example A sums to **120**; Example B sums to **40**; empty standard / `something wrong` → lowest value (5/10); `comparePangkat`, `compareJenjang`, `comparePredikatSKP` produce correct labels incl. unknown-value → `something wrong`.
