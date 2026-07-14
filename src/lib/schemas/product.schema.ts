import { z } from 'zod';

export const productSchema = z.object({
  title: z.string().min(1, 'El título es obligatorio'),
  slug: z.string().min(1, 'El slug es obligatorio').regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  description: z.string().min(1, 'La descripción es obligatoria'),
  price: z.coerce.number().min(0, 'El precio debe ser un valor positivo'),
  costPrice: z.coerce.number().min(0, 'El costo debe ser un valor positivo'),
  inStock: z.coerce.number().min(0, 'El stock debe ser un valor positivo'),
  tags: z.string().min(1, 'Las etiquetas son obligatorias'),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  discount: z.coerce.number().min(0, 'Mínimo 0%').max(100, 'Máximo 100%').default(0).optional(),
  discountEndDay: z.coerce.number().min(1, 'Día (1-31)').max(31, 'Día (1-31)').optional().or(z.literal(0)),
  discountEndMonth: z.coerce.number().min(1, 'Mes (1-12)').max(12, 'Mes (1-12)').optional().or(z.literal(0)),
  discountEndTime: z.string().optional().nullable(),
  attributes: z.array(
    z.object({
      name: z.string().min(1, 'El nombre del atributo es obligatorio'),
      values: z.string().min(1, 'Los valores del atributo son obligatorios (separados por coma)')
    })
  ).default([]),
  // images es validado de otra forma típicamente ya que viene de un Input file
  images: z.any().optional()
}).refine(data => {
  if (data.discount && data.discount > 0) {
    if (!data.discountEndDay || data.discountEndDay === 0 || !data.discountEndMonth || data.discountEndMonth === 0 || !data.discountEndTime) {
      return false;
    }
  }
  return true;
}, {
  message: "Falta día, mes u hora",
  path: ["discountEndDay"]
}).refine(data => {
  if (data.discount && data.discount > 0 && data.discountEndDay && data.discountEndMonth && data.discountEndTime) {
    const year = new Date().getFullYear();
    const dateStr = `${year}-${String(data.discountEndMonth).padStart(2, '0')}-${String(data.discountEndDay).padStart(2, '0')}T${data.discountEndTime}:00`;
    const endsAt = new Date(dateStr);
    
    if (endsAt <= new Date()) {
      return false;
    }
  }
  return true;
}, {
  message: "La fecha no puede estar en el pasado",
  path: ["discountEndDay"]
});

export type ProductFormData = z.infer<typeof productSchema>;
