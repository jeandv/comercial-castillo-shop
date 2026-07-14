import { z } from 'zod';

export const addressSchema = z.object({
  firstName: z.string().min(1, 'El nombre es obligatorio'),
  lastName: z.string().min(1, 'El apellido es obligatorio'),
  address: z.string().min(1, 'La dirección es obligatoria'),
  address2: z.string().optional(),
  postalCode: z.string().min(1, 'El código postal es obligatorio'),
  city: z.string().min(1, 'La ciudad es obligatoria'),
  country: z.string().min(1, 'El país es obligatorio'),
  phone: z.string().min(1, 'El teléfono es obligatorio'),
  mrwOffice: z.preprocess((val) => {
    if (!val || val === '') return undefined;
    const num = Number(val);
    return isNaN(num) ? undefined : num;
  }, z.number().optional()),
  cedula: z.string().min(1, 'La cédula es obligatoria'),
  rememberAddress: z.boolean().optional(),
  shippingMethod: z.enum(['DELIVERY', 'PICKUP', 'MRW_OFFICE']).default('DELIVERY'),
  lat: z.number().optional(),
  lng: z.number().optional(),
})
.superRefine((data, ctx) => {
  // Si es Delivery, validamos campos requeridos que por defecto eran opcionales si fuesen PICKUP (opcionalmente)
  // Por ahora lo dejamos simple. Pero si es MRW_OFFICE, mrwOffice es requerido.
  if (data.shippingMethod === 'MRW_OFFICE' && !data.mrwOffice) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "La sucursal de MRW es obligatoria para este tipo de envío",
      path: ['mrwOffice'],
    });
  }
});

// AddressFormData = tipo de SALIDA (después del preprocess), usado en onSubmit
export type AddressFormData = z.output<typeof addressSchema>;

// AddressFormInput = tipo de ENTRADA del form (lo que el usuario tipea)
export type AddressFormInput = z.input<typeof addressSchema>;
