import { z } from 'zod';

export const categorySchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(255),
});

export type CategoryFormData = z.infer<typeof categorySchema>;
