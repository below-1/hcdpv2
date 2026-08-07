# 002 — `@hcdp/domain` (Tipe, Enum, Logika Skoring)

## Initial state

- Tidak ada tipe/logika bersama; SPEC §5 (model data) dan §5.12.3 (skor numerik, pola dua langkah) hanya prosa + `knowledges/scoring-examples/*.txt`.
- Struktur monorepo + `tsconfig.base.json` sudah ada (ticket 001).

## Goal

Buat `packages/domain` (`@hcdp/domain`), dikonsumsi sebagai **source** (export `.ts` mentah, tanpa build step), berisi:

1. **Tipe entitas** — cermin SPEC §5: KelompokJabatan, Jabatan, Standar (+ Diklat/Syarat), Kompetensi, ASN, Sesi, Penugasan, Penilaian Kompetensi/Diklat/Syarat, Pengguna.
2. **Enum & konstanta domain** — `kategori` (`bidang`/`manajerial`/`360`), `jenis` diklat, `item` syarat, `label`, `skalaNilai`, urutan `kategoriNilaiSKP` (`Kurang < Cukup < Baik < Sangat Baik`), `tingkatKepentingan`.
3. **Logika skoring murni** per dimensi (keputusan #27–#30) — dipakai frontend untuk preview label live DAN backend untuk recompute otoritatif.

Kode adalah **source of truth** untuk tabel konversi; `knowledges/` adalah dokumentasi yang mengikuti kode.

## Definition of done

- `src/enums.ts`: seluruh enum + urutan `kategoriNilaiSKP`.
- `src/types.ts`: tipe entitas sesuai §5 (termasuk field `skor`/`label`/`nilaiKonversi`, `skalaNilai`).
- `src/scoring/`:
  - `bidang.ts` — `compareBidang(nilaiASN, levelWajib) → label` (tier asimetris `Diatas/Sesuai/Dibawah -1/-2/-3`) + konversi `3/2.5/2/1.5/1/0` (incl. `something wrong` → 0).
  - `manajerial.ts` — compare vs `nilaiStandard` → `Diatas/Sesuai/Dibawah` + `4/3/1`, `something wrong` → 0. Dipakai juga untuk 360.
  - `diklat.ts` — konversi manual label → angka: `Sesuai→4`, `Relevan→3`, `Tidak Sesuai→1`, `something wrong→1`, `empty→0`.
  - `syarat.ts` — per item: Pengalaman/Bidang Ilmu `25/15/5`; Pangkat `30/20/10`; Jenjang Pendidikan `20/15/10`; Predikat SKP auto `30/20/10`; `something wrong`/standard kosong → nilai terendah.
- `package.json` `exports` mengarah ke `.ts` mentah (source consumption).
- Unit test mengasertikan contoh work dari §5.12.3: Bidang **15**, 360 **20**, Diklat **7**, Syarat **120**.
- `bun run check` (tsc) lolos.
