import { describe, expect, it } from 'bun:test';
import { agregasiResponseSchema, bobotDimensiSchema, updateSesiBobotSchema } from './agregasi';

describe('bobotDimensiSchema', () => {
	it('validates correct bobot summing to 100%', () => {
		const result = bobotDimensiSchema.safeParse({
 			bidang: 20,
 			manajerial: 20,
 			'360': 20,
 			diklat: 15,
 			syarat: 15,
 			potensi: 10
 		});
		expect(result.success).toBe(true);
	});

	it('rejects bobot not summing to 100%', () => {
		const result = bobotDimensiSchema.safeParse({
 			bidang: 20,
 			manajerial: 20,
 			'360': 20,
 			diklat: 20,
 			syarat: 20,
 			potensi: 10
 		});
		expect(result.success).toBe(false);
	});

	it('rejects zero or negative weights', () => {
		const result = bobotDimensiSchema.safeParse({
 			bidang: 0,
 			manajerial: 30,
 			'360': 20,
 			diklat: 20,
 			syarat: 20,
 			potensi: 10
 		});
		expect(result.success).toBe(false);
	});

	it('validates updateSesiBobotSchema', () => {
		const result = updateSesiBobotSchema.safeParse({
			bobotDimensi: {
				bidang: 25,
				manajerial: 25,
				'360': 15,
				diklat: 15,
				syarat: 10,
				potensi: 10
			}
		});
		expect(result.success).toBe(true);
	});

	it('validates agregasiResponseSchema with kategoriPotensi and box', () => {
		const dimensi = {
			achievableMax: 1,
			totalNilai: 1,
			normalized: 1,
			weight: 20,
			weightedScore: 20,
			isComplete: true
		};
		const base = {
			bobot: { bidang: 20, manajerial: 20, '360': 20, diklat: 15, syarat: 15, potensi: 10 },
			dimensi: { bidang: dimensi, manajerial: dimensi, '360': dimensi, diklat: dimensi, syarat: dimensi, potensi: dimensi }
		};
		expect(agregasiResponseSchema.safeParse({ ...base, final: 85.5, kategoriPotensi: 'Potensial Tinggi', box: 9 }).success).toBe(true);
		expect(agregasiResponseSchema.safeParse({ ...base, final: null, kategoriPotensi: null, box: null }).success).toBe(true);
	});

	it('rejects invalid kategoriPotensi or out-of-range box', () => {
		const dimensi = {
			achievableMax: 1,
			totalNilai: 1,
			normalized: 1,
			weight: 20,
			weightedScore: 20,
			isComplete: true
		};
		const base = {
			bobot: { bidang: 20, manajerial: 20, '360': 20, diklat: 15, syarat: 15, potensi: 10 },
			dimensi: { bidang: dimensi, manajerial: dimensi, '360': dimensi, diklat: dimensi, syarat: dimensi, potensi: dimensi }
		};
		expect(agregasiResponseSchema.safeParse({ ...base, final: 85.5, kategoriPotensi: 'Luar Biasa', box: 9 }).success).toBe(false);
		expect(agregasiResponseSchema.safeParse({ ...base, final: 85.5, kategoriPotensi: 'Potensial Tinggi', box: 10 }).success).toBe(false);
		expect(agregasiResponseSchema.safeParse({ ...base, final: 85.5, kategoriPotensi: 'Potensial Tinggi', box: 0 }).success).toBe(false);
	});
});
