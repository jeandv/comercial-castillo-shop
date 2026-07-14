import { z } from "zod";

export const productToOrderSchema = z.object({
  productId: z.string().uuid("productId debe ser un UUID válido"),
  quantity: z
    .number()
    .int()
    .min(1, "Cantidad mínima: 1")
    .max(100, "Cantidad máxima: 100"),
  variantOptions: z.record(z.string().max(50), z.string().max(100)),
});

export const addressSchema = z.object({
  firstName: z.string().min(1).max(100).trim(),
  lastName: z.string().min(1).max(100).trim(),
  address: z.string().min(1).max(200).trim(),
  address2: z.string().max(200).trim().optional(),
  city: z.string().min(1).max(100).trim(),
  postalCode: z.string().min(1).max(20).trim(),
  phone: z.string().min(7).max(20).trim(),
  country: z.string().min(2).max(10),
  cedula: z.string().max(20).trim().optional(),
  mrwOffice: z.number().int().positive().optional(),
  shippingMethod: z.enum(["DELIVERY", "PICKUP", "MRW_OFFICE"]).default("DELIVERY"),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export type ProductToOrderInput = z.infer<typeof productToOrderSchema>;
