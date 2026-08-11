# Performance Impact — Domain-Driven Design (hcdpv2)

**Date:** 2026-08-11
**Scope:** DB-mostly. Target runtime: Bun + Hono + SQLite (`file:local.db` via `@libsql/client`),
single org, e2-micro class host (1 shared vCPU / 1GB RAM).

## Executive summary

DDD layering did **not** cause perf problems at the repo layer — `apps/api/src/infra/drizzle/repos.ts`
batches reads well (`inArray` + `groupBy` in `standarWithChildren`, `withDefaults`). The cost lives in
two places the hexagonal split *encourages*:

1. **Services compose many tiny repo calls** — aggregation that belongs in one JOIN is done as N
   sequential single-entity queries in a JS loop (N+1 at the *service* layer, not the ORM).
2. **Missing DB indexes** on the hottest FK columns — `list(sesiId)`, `listByAsn`,
   `getActiveForJabatan` etc. are **full table scans**.

At current seed-scale data this is latent, not acute. It bites at import time and on rekap/dashboard
pages at hundreds+ of penugasans.

## 1. Index coverage audit — schema vs query

| Query pattern | Filter | Index? | Verdict |
|---|---|---|---|
| `penugasan.list(sesiId)` — rekap, sesi page, advance-after-submit | `penugasan.sesiId` | ❌ none | **scan** |
| `penugasan.listByAsn` — hasil | `penugasan.asnId` | ❌ none | **scan** |
| `penugasan.listByPenilai` | `penugasan.penilaiId` | ❌ none | **scan** |
| `standar.getActiveForJabatan` / `nextVersi` / `list` | `standar.jabatanId` (+`aktif`) | ❌ none | **scan** |
| `asn.list({jabatanId})` | `asn.jabatanId` | ❌ none | **scan** |
| `asn.listJabatanHistory` | `asnJabatanHistory.asnId` | ❌ none | **scan** |
| `asn.getByNip` | `asn.nip` | ✅ unique | OK |
| `penilaian*.list(penugasanId)` | `penugasanId` prefix | ✅ unique on (penugasanId, …) | OK |
| `kelompokKompetensi` by kelompok | — | ✅ unique (kelompok, kompetensi) | OK |
| `jabatan.findByNamaNormalized` | `jabatan.nama` (normalized) | ❌ none | **full scan per call** |

6 FK columns unindexed. SQLite has **no implicit index on FK columns** — highest-value fix.

## 2. Query amplification (N+1, service layer)

`agregasiService.getAgregasiForPenugasan` is the hot function: **~11 queries/call**
(penugasan.get + sesi.get + standar.get [1 + 4 children] + 3 lists + potensi). Called *per penugasan*
inside loops:

| Endpoint / path | Queries per unit | Growth |
|---|---|---|
| `GET /api/penugasan/:sesiId` (listItems) | ~14/penugasan | O(14N) |
| `GET /api/sesi/:id/rekap` | ~17/penugasan | O(17N) |
| `GET /api/dashboard` | ~11/disubmit penugasan | O(11M) |
| `GET /api/asn/:id/hasil` (getHasilForAsn) | ~16/penugasan | O(16N) |
| `POST /api/penugasan/:id/penilaian` (saveDraft) | ~67 total | fixed-ish, heavy |
| import ASN | ~3–5/row, 2 of them full scans | O(R × Jabatan) |

**Worst interactive path — `saveDraft`:** 23 upserts × (insert + read-back SELECT) + `buildContext`
≈ **67 round trips** per draft save. Every `upsertKompetensi/Diklat/Syarat/Potensi` in `repos.ts`
does `onConflictDoUpdate` then re-SELECTs the row (no `.returning()`).

**Rekap at 500 penugasans:** ~8,500 sequential queries ≈ 0.5–2s on a shared e2-micro core.

## 3. Import path (worst absolute)

`apps/api/src/services/importAsn.ts` per row:
- `findByNamaNormalized` → **full `jabatan` scan**, re-normalizing every row name in JS
- `getByNip` (indexed, fine)
- new jabatan? → `nextJabatanKode` → **another full `jabatan` scan** (max in JS)
- upsert — **not wrapped in one transaction** → fsync per row

5,000-row import ≈ 15–25k queries + repeated O(Jabatan) scans, no transaction.

## 4. What DDD specifically causes here

- **Aggregate materialization over-fetching:** pure domain treats `Standar` as one aggregate, so even
  a single-field need (`isDiklatEmpty`) loads the full standar + 4 child tables + JSON blobs
  (`standar.get` = 5 queries). Correctness-pure, query-expensive.
- **Snapshot JSON denormalization** (`asnSnapshot`, `bobotDimensi`, `daftar` as JSON) — genuine DDD
  win for immutability; costs are minor (blob size), not a problem.
- **The spill cleanup (ticket 031) moved logic, not query patterns** — N+1s pre-date and survive it,
  because aggregation still composes fine-grained port calls.

## 5. Recommended fixes (priority order)

| # | Fix | Effort | Impact |
|---|---|---|---|
| P0 | **6 indexes** via new migration (sesiId, asnId, penilaiId on penugasan; jabatanId on standar; jabatanId on asn; asnId on asn_jabatan_history; composite `(jabatan_id, aktif)`) | small | kills all scans |
| P1 | **Batch agregasi:** new repo method `listPenilaianForPenugasans(ids)` (inArray) + `getAgregasiForPenugasans(ids)` computing scores in memory → rekap/dashboard/getHasilForAsn O(17N)→O(7) | medium | rekap/dashboard 10–20× |
| P2 | **Batch listItems:** fetch all asn/pengguna/jabatan/standar in one pass with inArray | medium | sesi list 10× |
| P3 | **Import:** wrap rows in a single transaction; replace `nextJabatanKode` scan with `MAX(kode)` SQL; index/skip `findByNamaNormalized` scan | medium | import 5–10× |
| P4 | **Upsert read-back:** use `.returning()` instead of insert+select | trivial | saveDraft ~2× |
| P5 | **SQLite pragmas:** `journal_mode=WAL` + `busy_timeout` on open — matters under concurrent penilai submits on 1GB host | trivial | concurrency safety |

## Bottom line

Nothing is *broken* at current scale; all paths work and tests are green. Risk concentrates in 3
places — sesi/rekap/dashboard pages as penugasan counts grow, and bulk ASN import. All fixes are
additive repo/schema work; **no domain or contract changes needed** (hexagonal boundary keeps this
off the domain code entirely). P0 alone removes every full-table scan for ~30 min of work.
