# 002 — `@hcdp/domain` (Types, Enums, Scoring Logic)

## Initial state

- No shared types/logic exist; SPEC §5 (data model) and §5.12.3 (numeric scores, two-step pattern) are only prose + `knowledges/scoring-examples/*.txt`.
- The monorepo structure + `tsconfig.base.json` already exist (ticket 001).

## Goal

Create `packages/domain` (`@hcdp/domain`), consumed as **source** (raw `.ts` exports, no build step), containing:

1. **Entity types** — mirroring SPEC §5: KelompokJabatan, Jabatan, Standar (+ Diklat/Syarat), Kompetensi, ASN, Sesi, Penugasan, Penilaian Kompetensi/Diklat/Syarat, Pengguna.
2. **Domain enums & constants** — `kategori` (`bidang`/`manajerial`/`360`), diklat `jenis`, syarat `item`, `label`, `skalaNilai`, `kategoriNilaiSKP` ordering (`Kurang < Cukup < Baik < Sangat Baik`), `tingkatKepentingan`.
3. **Pure scoring logic** per dimension (decisions #27–#30) — used by the frontend for live label preview AND by the backend for authoritative recompute.

Code is the **source of truth** for conversion tables; `knowledges/` is documentation that follows the code.

## Definition of done

- `src/enums.ts`: all enums + the `kategoriNilaiSKP` ordering.
- `src/types.ts`: entity types per §5 (including `skor`/`label`/`nilaiKonversi` fields, `skalaNilai`).
- `src/scoring/`:
  - `bidang.ts` — `compareBidang(nilaiASN, levelWajib) → label` (asymmetric tiers `Diatas/Sesuai/Dibawah -1/-2/-3`) + conversion `3/2.5/2/1.5/1/0` (incl. `something wrong` → 0).
  - `manajerial.ts` — compare vs `nilaiStandard` → `Diatas/Sesuai/Dibawah` + `4/3/1`, `something wrong` → 0. Also used for 360.
  - `diklat.ts` — manual label → number conversion: `Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`, `something wrong→1`, `empty→0`.
  - `syarat.ts` — per item: Pengalaman/Bidang Ilmu `25/15/5`; Pangkat `30/20/10`; Jenjang Pendidikan `20/15/10`; Predikat SKP auto `30/20/10`; `something wrong`/empty standard → lowest value.
- `package.json` `exports` points to raw `.ts` (source consumption).
- Unit tests assert the worked examples from §5.12.3: Bidang **15**, 360 **20**, Diklat **7**, Syarat **120**.
- `bun run check` (tsc) passes.
