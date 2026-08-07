# 003 — `@hcdp/contract` (Skema Zod API)

## Initial state

- `@hcdp/domain` sudah ada (ticket 002): tipe entitas + logika skoring.
- Belum ada kontrak HTTP (shape request/response) untuk REST API.

## Goal

Buat `packages/contract` (`@hcdp/contract`) — **satu sumber kebenaran format wire** untuk seluruh API Hono, dikonsumsi oleh backend (validasi route + infer tipe) DAN frontend (validasi respons + typed fetch client). Full-stack Zod validation (keputusan: kedua sisi).

Skema mengacu pada entity di `@hcdp/domain`; jangan duplikasi definisi enum — impor dari domain bila memungkinkan agar satu sumber kebenaran domain.

## Definition of done

- Modul skema per resource:
  - `asn.ts` — daftar, detail, hasil impor.
  - `jabatan.ts` & `kelompok-jabatan.ts` — CRUD + set default kompetensi.
  - `standar.ts` — CRUD/versi/aktivasi, dimensi Bidang/Diklat/Syarat + override Manajerial/360.
  - `sesi.ts` & `penugasan.ts` — buat/atur sesi, tugaskan (1:1, snapshot), status.
  - `penilaian.ts` — save label/nilaiKonversi per item (Bidang/Manajerial/360/Diklat/Syarat), submit penugasan, finalisasi.
  - `import.ts` — unggah TSV/CSV, ringkasan `ImportBatch`.
  - `pengguna.ts` — role (untuk role switcher dev).
- Tiap modul mengekspor skema Zod + tipe hasil `z.infer`.
- `package.json` `exports` mengarah ke `.ts` mentah (source consumption).
- `bun run check` (tsc) lolos.
