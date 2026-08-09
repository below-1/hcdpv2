# 017 — Hasil Akhir Lengkap: Kategori Potensi + Box Kategorisasi

> **Status:** ✅ Done

## Goal

Perkaya hasil akhir penilaian ASN di luar skor. Setiap penugasan menghasilkan: skor akhir
(lama), **kategori potensi** (bucket skor), dan **box kategorisasi** (matriks potensi ×
predikat kinerja). Ditampilkan di rekap, agregasi per penugasan, detail penilaian (ASN),
dan dashboard.

## Keputusan (hasil clarifikasi)

- **Skor sumber kategori potensi:** final agregat (0–100, rounded 2 desimal).
- **Cut kontinu:** `<26` Potensial Rendah, `26–39` Potensial Menengah, `>39` Potensial Tinggi.
- **Box:** matriks potensi × predikat kinerja (confirmed):
  Rendah+bawah=1, Rendah+sesuai=2, Menengah+bawah=3, Rendah+atas=4, Menengah+sesuai=5,
  Tinggi+bawah=6, Menengah+atas=7, Tinggi+sesuai=8, Tinggi+atas=9.
- **Vocab kanonik predikat kinerja** (seed style): `Perlu Perbaikan`, `Sesuai Ekspektasi`,
  `Diatas Ekspektasi`. Normalisasi saat impor; nilai tak dikenal → `null`.
- **Nilai invalid/kosong → `null`** (bukan fallback box 9).
- **Incomplete (final `null`) → kategori `null`, box `null`.**
- **UI:** label Indonesia + warna intensitas naik dari primary (gold), box 1 terang → box 9 tergelap.
- **Label box (Indonesia):** 1 Bermasalah, 2 Kurang Sesuai, 3 Berkinerja Rendah,
  4 Potensi Terabaikan, 5 Kinerja Solid, 6 Berpotensi Tinggi, 7 Kinerja Baik,
  8 Bintang, 9 Bintang Kinerja.
- **Dashboard:** distribusi jumlah ASN per box (1–9) dari penugasan `disubmit`.

## Sub-tickets

- [017a1-agregasi-lengkap-domain-contract.md](file:///home/jorda/hcdpv2/tickets/017a1-agregasi-lengkap-domain-contract.md) — domain scoring + contract schemas. ✅ Done
- [017a2-agregasi-lengkap-api-backend.md](file:///home/jorda/hcdpv2/tickets/017a2-agregasi-lengkap-api-backend.md) — service wiring + import normalization. ✅ Done
- [017a3-agregasi-lengkap-web-ui.md](file:///home/jorda/hcdpv2/tickets/017a3-agregasi-lengkap-web-ui.md) — rekap, detail penilaian, dashboard. ✅ Done

## Definition of Done

- [x] Semua sub-ticket selesai.
- [x] `bun run lint`, `bun run check`, `bun run test` pass.
