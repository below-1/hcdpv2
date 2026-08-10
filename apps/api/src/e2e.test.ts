import { describe, expect, test } from 'bun:test';
import { createApp } from './index';

const app = await createApp();

describe('Admin End-to-End Flow (006b-5)', () => {

	test('full chain: import -> auto-review -> standar -> sesi -> penugasan -> penilaian -> finalisasi', async () => {
		// 1. Import TSV with a new ASN and new Jabatan
		const tsvContent = `NIP\tNama\tJabatan\tPangkat\tGolongan\tPendidikan\tBidang\tUnit\tPengalaman\tSKP\tPredikat
199001012020011001\tE2E Test ASN\tJabatan Baru E2E\tPenata\tIII/c\tS1\tTeknik\tDinas E2E\t5 Tahun\tBaik\tSangat Baik`;

		const formData = new FormData();
		formData.append('file', new File([tsvContent], 'import_e2e.tsv', { type: 'text/tab-separated-values' }));

		const importRes = await app.request('/api/asn/import', {
			method: 'POST',
			headers: { 'X-Dev-Role': 'admin' },
			body: formData
		});
		expect(importRes.status).toBe(200);
		const importBody = await importRes.json();
		expect(importBody.batch.jumlahAsnBaru).toBe(1);
		expect(importBody.autoCreatedJabatan.length).toBeGreaterThan(0);
		const createdJabatan = importBody.autoCreatedJabatan[0];

		// Find created ASN
		const asnListRes = await app.request('/api/asn?q=199001012020011001', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		const asnListBody = await asnListRes.json();
		expect(asnListBody.items).toHaveLength(1);
		const createdAsn = asnListBody.items[0];

		// 2. Auto-review Jabatan (/jabatan/auto)
		const autoListRes = await app.request('/api/jabatan/auto', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(autoListRes.status).toBe(200);
		const autoListBody = await autoListRes.json();
		expect(autoListBody.items.some((j: { id: string }) => j.id === createdJabatan.id)).toBe(true);

		// Confirm Jabatan
		const confirmJabRes = await app.request(`/api/jabatan/${createdJabatan.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'admin' },
			body: JSON.stringify({ nama: createdJabatan.nama })
		});
		expect(confirmJabRes.status).toBe(200);
		const confirmedJab = await confirmJabRes.json();
		expect(confirmedJab.autoCreated).toBe(false);

		// 3. Build & Activate Standar for Jabatan
		const createStandarRes = await app.request('/api/standar', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'admin' },
			body: JSON.stringify({ jabatanId: createdJabatan.id, copyFromActive: false })
		});
		expect(createStandarRes.status).toBe(201);
		const draftStandar = await createStandarRes.json();
		expect(draftStandar.aktif).toBe(false);

		// Activate Standar
		const activateStandarRes = await app.request(`/api/standar/${draftStandar.id}/aktivasi`, {
			method: 'POST',
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(activateStandarRes.status).toBe(200);
		const activeStandar = await activateStandarRes.json();
		expect(activeStandar.aktif).toBe(true);

		// 4. Create Sesi & Assign Penugasan
		const createSesiRes = await app.request('/api/sesi', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'admin' },
			body: JSON.stringify({ nama: 'Sesi E2E Integration Test', periode: '2026-E2E' })
		});
		expect(createSesiRes.status).toBe(201);
		const createdSesi = await createSesiRes.json();

		// Activate Sesi
		await app.request(`/api/sesi/${createdSesi.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'admin' },
			body: JSON.stringify({ status: 'aktif' })
		});

		// Get Penilai ID
		const penilaiRes = await app.request('/api/pengguna?role=penilai', {
			headers: { 'X-Dev-Role': 'admin' }
		});
		const penilaiBody = await penilaiRes.json();
		const penilai = penilaiBody.items[0];

		// Create Penugasan
		const createPenugasanRes = await app.request(`/api/sesi/${createdSesi.id}/penugasan`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'admin' },
			body: JSON.stringify({ asnId: createdAsn.id, penilaiId: penilai.id })
		});
		expect(createPenugasanRes.status).toBe(201);
		const penugasanItem = await createPenugasanRes.json();

		// 5. Penilai submits Assessment (006a flow)
		const getContextRes = await app.request(`/api/penugasan/${penugasanItem.id}/penilaian`, {
			headers: { 'X-Dev-Role': 'penilai' }
		});
		expect(getContextRes.status).toBe(200);
		const context = await getContextRes.json();

		const masterKomRes = await app.request('/api/kompetensi', { headers: { 'X-Dev-Role': 'penilai' } });
		const masterKomBody = await masterKomRes.json();

		const kompetensiBody: Array<{ kompetensiId: string; kategori: string; skor: number | string; label: string }> = [];
		for (const b of context.snapshot.bidangs) {
			kompetensiBody.push({
				kompetensiId: b.kompetensiId,
				kategori: 'bidang',
				skor: 'BAIK',
				label: 'Sesuai Standar'
			});
		}
		for (const k of masterKomBody.items) {
			if (k.kategori === 'manajerial' || k.kategori === '360') {
				kompetensiBody.push({
					kompetensiId: k.id,
					kategori: k.kategori,
					skor: 4,
					label: 'Sesuai Standar'
				});
			}
		}

		const savePenilaianRes = await app.request(`/api/penugasan/${penugasanItem.id}/penilaian`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'penilai' },
			body: JSON.stringify({
				kompetensi: kompetensiBody,
				diklat: [],
				syarat: []
			})
		});
		expect(savePenilaianRes.status).toBe(200);

		const savePotensiRes = await app.request(`/api/penugasan/${penugasanItem.id}/potensi`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json', 'X-Dev-Role': 'penilai' },
			body: JSON.stringify({
				items: { KB: 80, KK: 80, MM: 80, PK: 80, POL: 80, TEG: 80, PD: 80, KD: 80, TAAT: 80, SE: 80, DTS: 80, MB: 80, ID: 80 }
			})
		});
		expect(savePotensiRes.status).toBe(200);

		const submitPenilaianRes = await app.request(`/api/penugasan/${penugasanItem.id}/submit`, {
			method: 'POST',
			headers: { 'X-Dev-Role': 'penilai' }
		});
		expect(submitPenilaianRes.status).toBe(200);

		// 6. Verify status transition to menunggu_finalisasi
		const sesiDetailRes = await app.request(`/api/sesi/${createdSesi.id}`, {
			headers: { 'X-Dev-Role': 'admin' }
		});
		const sesiDetailBody = await sesiDetailRes.json();
		expect(sesiDetailBody.sesi.status).toBe('menunggu_finalisasi');

		// 7. Admin Finalizes Sesi
		const finalizeRes = await app.request(`/api/sesi/${createdSesi.id}/finalisasi`, {
			method: 'POST',
			headers: { 'X-Dev-Role': 'admin' }
		});
		expect(finalizeRes.status).toBe(200);
		const finalizedSesi = await finalizeRes.json();
		expect(finalizedSesi.status).toBe('selesai');
	});
});
