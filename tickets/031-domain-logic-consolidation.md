# 031 — Konsolidasi Spill Logic Domain ke `@hcdp/domain/core`

> **Status:** ✅ Done

## Problem

Lapisan hexagonal bocor: aturan bisnis tersebar di `apps/api/src/services/*`, padahal milik
`@hcdp/domain`. Bila tabel poin syarat/kompetensi atau state machine sesi berubah, API harus
diubah juga — dua sumber kebenaran. Temuan spill:
- `services/agregasi.ts` — `MAX_PER_SYARAT_ITEM` (duplikat poin `syaratNilai`) + magic
  `maxPossibleNilai` 3/4.
- `services/standar.ts` — `JENIS_LIST`/`ITEM_LIST` (duplikat `JENIS_DIKLAT`/`ITEM_SYARAT`),
  default `levelWajib:'CUKUP'`, `kepentingan:'Penting'`, `cloneStandar`.
- `services/penilaian.ts` — `requiredMissing()` (aturan kelengkapan), `sum()` inline.
- `services/rekap.ts` — `sum()` inline (presentasi boleh, helper dipindah).
- `services/importAsn.ts` — validasi baris (NIP kosong/dupe), derivasi status batch.
- `services/potensiBatch.ts` — validasi header CSV + range 0–100.
- `services/sesi.ts` — state machine sesi (draft↔aktif, auto-advance submit, gate finalisasi,
  lock bobot).

## Scope

Pindahkan aturan tsb ke fungsi murni di `packages/domain/src/core/` (dir baru). API service
tinggal orkestrasi I/O via port. **Nol perubahan perilaku** — angka, pesan, alur sama.

### Domain baru (`packages/domain/src/core/`)
- `constants.ts` — `DIMENSI_MAX_POIN = { bidang:3, manajerial:4, '360':4, diklat:4 }`,
  `SYARAT_ITEM_MAX_POIN = { pengalaman:25, bidangIlmu:25, pangkat:30, jenjangPendidikan:20, predikatSKP:30 }`
  (lengkapi `bidangIlmu` yang di-API hanya fallback `?? 25`).
- `standar.ts` — `createStandarTemplate(...)`, `cloneStandar(active, versi, now)`.
- `import.ts` — `deriveImportStatus(total, failed)`, predikat validasi baris.
- `potensi-import.ts` — validator header (`NIP` + semua `POTENSI_ITEM_KEYS`), `parsePotensiValue` (int 0–100).
- `penilaian.ts` — `missingRequiredItems(snapshot, rowsK, rowsD, rowsS, potensi)`, `sumNilaiKonversi(rows)`.
- `sesi.ts` — `canTransition(cur, target)`, `nextStatusAfterSubmit(assignments)`, `canUpdateBobot(status)`, `canFinalize(status)`.
- Ekspor dari `index.ts`.

### API edit
- `agregasi.ts` — import consts, hapus lokal.
- `standar.ts` — pakai `JENIS_DIKLAT`/`ITEM_SYARAT` + factory.
- `penilaian.ts` — `requiredMissing` → `missingRequiredItems`; `sum` → `sumNilaiKonversi`.
- `rekap.ts` — `sum` → `sumNilaiKonversi` (tetap presentasi).
- `importAsn.ts`, `potensiBatch.ts` — pakai predikat/validator domain.
- `sesi.ts` — guard → helper domain, throw `validation()` di service.

### Tidak disentuh
- `rekap.ts` logika rekap (presentation layer, hanya helper `sum` di-hoist).
- `matching.ts` (kode-gen jabatan, urusan infra API).

## Implemented Scope

- `packages/domain/src/core/` (baru, 6 modul + 6 test):
  - `constants.ts` — `DIMENSI_MAX_POIN`, `SYARAT_ITEM_MAX_POIN` (menggantikan
    `MAX_PER_SYARAT_ITEM` + angka magic 3/4 di `agregasi.ts`; `bidangIlmu` kini eksplisit 25
    alih-alih fallback `?? 25`).
  - `standar.ts` — `cloneStandar`, `createStandarTemplate`, `isDiklatEmpty`, `isSyaratEmpty`
    (menggantikan `services/standar-utils.ts` + template inline).
  - `import.ts` — `deriveImportStatus`, `isValidNip`.
  - `potensi-import.ts` — `parsePotensiHeader`, `parsePotensiValue`.
  - `penilaian.ts` — `missingRequiredItems`, `sumNilaiKonversi`, `sumNilai`.
  - `sesi.ts` — `canTransition`, `canUpdateBobot`, `canFinalize`, `nextStatusAfterSubmit`.
  - Diekspor via `index.ts`.
- API service dipangkas jadi orkestrasi I/O: `agregasi.ts`, `standar.ts`, `penugasan.ts`,
  `penilaian.ts`, `rekap.ts`, `importAsn.ts`, `potensiBatch.ts`, `sesi.ts`, `db/seed.ts`.
- Bonus: `standar.ts` membuang 2 query kompetensi mati (`listByKategori('manajerial'/'360')`
  yang hasilnya tak terpakai).
- `services/standar-utils.ts` dihapus.

## Tests
- Unit domain baru: `core/constants`, `core/standar`, `core/import`, `core/potensi-import`,
  `core/penilaian`, `core/sesi` (termasuk matrix transisi).
- Regression: seluruh suite API (68), domain (88), contract (47) pass tanpa edit test lama.

## Tests
- Unit domain baru: `core/constants`, `core/sesi` (**matrix transisi**), `core/import`,
  `core/potensi-import`, `core/standar`, `core/penilaian`.
- Regression: test API lama (agregasi, rekap, penilaian-route, syarat, e2e) harus pass tanpa edit.
## Definition of Done

- [x] Semua aturan spill di atas hidup di `@hcdp/domain/core`, API hanya panggil.
- [x] Tidak ada konstanta/rule duplikat tersisa di `apps/api/src/services/*`.
- [x] `bun run check && bun run lint && bun run test` pass.
- [x] Ticket update status ✅ + commit di branch `refactor/domain-consolidation`.
