# 004 — API Skeleton (Hono, In-Memory Store)

## Initial state

- `@hcdp/domain` + `@hcdp/contract` ada (ticket 002/003).
- Belum ada backend; tidak ada route, CORS, maupun service.

## Goal

Buat `apps/api` — **Hono app yang ber-evolusi, bukan mock yang dibuang** (keputusan: skeleton API dengan storage in-memory). Seluruh bagian kecuali data layer adalah API final; ticket 007 hanya menukar storage in-memory → Drizzle.

Isi skeleton:

1. Hono app + `hono/cors` (allow `CORS_ORIGIN`), mount semua route di bawah `/api`.
2. Validasi seluruh request/response lewat `@hcdp/contract`.
3. Service **agnostik-storage** (berjalan di atas interface repo, bukan DB spesifik):
   - Impor ASN (parse TSV/CSV, upsert per NIP, riwayat jabatan, auto-create jabatan, `ImportBatch`).
   - Matching ASN↔jabatan: normalisasi + cocok persis + auto-create (keputusan #32g).
   - Scoring recompute otoritatif via `@hcdp/domain` saat save penilaian.
4. Rule tingkat route: snapshot standar saat penugasan dibuat, 1 ASN : 1 penilai, blokir penugasan bila ASN tanpa standar aktif (#32h), finalisasi gating hasil.
5. **In-memory stores** (repository pattern) + **seed fixtures** realistis.

## Definition of done

- `GET /api/health` → 200.
- Seluruh route divalidasi `@hcdp/contract`; respons mengikuti shape kontrak.
- Save penilaian: backend recompute label & angka via `domain` dan menyimpannya (nilai input, label final, angka, catatan).
- Impor menghasilkan ringkasan: baru/diupdate/gagal + `ImportBatch`; jabatan auto-create untuk ASN tanpa kecocokan.
- Penugasan diblokir untuk ASN tanpa standar aktif; snapshot standar dikunci saat penugasan dibuat; tepat satu penilai per ASN.
- CORS mengizinkan `CORS_ORIGIN`; aplikasi jalan di `PORT` dari env.
- Seed fixtures realistis mencakup kelima dimensi skoring + kasus tepi: `something wrong`, `empty`, assignment terblokir.
- `bun run check` lolos; smoke test terhadap endpoint nyata lolos.
