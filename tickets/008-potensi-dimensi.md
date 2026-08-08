# 008 — Potensi Dimensi (Master Ticket)

> **Status:** ✅ Done

## Summary

Feature to add the 6th dimension (`potensi`) consisting of 13 integer items (range 0–100: `KB`, `KK`, `MM`, `PK`, `POL`, `TEG`, `PD`, `KD`, `TAAT`, `SE`, `DTS`, `MB`, `ID`). Score is direct average of 13 items. Integrated into 6-dimension aggregate. Assessor UI + Admin batch CSV/Excel import/export.

## Sub-tickets

- [x] **[`tickets/008a-domain-contract.md`](file:///home/jorda/hcdpv2/tickets/008a-domain-contract.md)** — Core domain enum, keys, scoring logic, Zod contracts.
- [x] **[`tickets/008b-db-api.md`](file:///home/jorda/hcdpv2/tickets/008b-db-api.md)** — Repository interface (`memory.ts`), API route handlers, batch CSV import/export handlers.
- [x] **[`tickets/008c-web-ui.md`](file:///home/jorda/hcdpv2/tickets/008c-web-ui.md)** — Assessor form UI, Admin CSV upload/export UI, `SPEC.md` documentation update.
