import { z } from 'zod';

export const noContentSchema = z.undefined();
export type NoContent = z.infer<typeof noContentSchema>;
