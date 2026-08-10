import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDb } from './client';

export function createTestDb() {
	return createDb(`file:${join(tmpdir(), `hcdp-test-${crypto.randomUUID()}.db`)}`);
}
