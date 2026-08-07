# 006 — Web Features (Layar UI-SPEC)

## Initial state

- SPA shell + routing + typed API client ada (ticket 005).
- API skeleton (ticket 004) melayani data in-memory di origin terpisah.

## Goal

Implementasikan layar sesuai UI-SPEC, berdasar skeleton API:

1. **Penilai** — form penilaian per ASN untuk kelima dimensi:
   - Bidang (8 kompetensi, level 4 tingkat, label auto + adjust).
   - Manajerial & 360 (skor 1–5, label auto + override).
   - Diklat (3 jenis, label manual subjektif).
   - Syarat (5 item, auto/manual per aturan #30).
   - **Preview label live** via `@hcdp/domain` (keputusan Q1-b) — label berubah instan sebelum submit; submit memanggil API yang recompute otoritatif.
2. **Admin** — impor ASN (unggah + ringkasan), pembangun standar + versi/aktivasi, kelola kelompok jabatan & jabatan, buat/atur sesi, tugaskan ASN+penilai, finalisasi hasil.
3. **ASN** — melihat data & hasil sesi yang sudah difinalisasi (hanya dirinya).

## Definition of done

- Penilai bisa menilai satu penugasan penuh (Bidang, Manajerial, 360, Diklat, Syarat) dengan label live yang berubah instan dan **konsisten dengan hasil recompute server** saat save.
- Admin bisa menjalankan alur end-to-end: impor → standar → sesi → tugaskan → (penilai submit) → finalisasi.
- Peran ASN hanya melihat hasil yang sudah difinalisasi.
- `something wrong` dan `empty` dirender sesuai statusnya; block-pada-tanpa-standar tampil dengan pesan jelas.
- Empty states & error states ditangani (loading, retry, invalidasi query).
- `bun run check` (tsc) + `bun run build` lolos.
