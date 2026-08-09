import { describe, expect, it } from 'bun:test';
import { bobotDimensiSchema, updateSesiBobotSchema } from './agregasi';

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
});
