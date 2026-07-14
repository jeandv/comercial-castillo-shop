import { z } from "zod";

export const couponTargetTypeValues = [
  "ALL",
  "CATEGORY",
  "BRAND",
  "CATEGORY_AND_BRAND",
  "PRODUCT",
] as const;

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "El código debe tener al menos 3 caracteres")
      .max(24, "Máximo 24 caracteres")
      .refine(
        (value) => /^[A-Z0-9]+$/.test(value),
        "Solo se permiten letras mayúsculas y números",
      ),
    discountPercentage: z.coerce
      .number()
      .int("Debe ser un porcentaje entero")
      .min(1, "Mínimo 1%")
      .max(100, "Máximo 100%"),
    day: z.string().min(1, "Requerido"),
    month: z.string().min(1, "Requerido"),
    year: z.string().min(1, "Requerido"),
    time: z.string().min(1, "Requerida"),
    maxUsesPerUser: z.coerce
      .number()
      .int("Debe ser un número entero")
      .min(1, "Mínimo 1 uso por usuario")
      .max(100, "Máximo 100 usos por usuario"),
    targetType: z.enum(couponTargetTypeValues),
    categoryId: z.string().optional(),
    brandId: z.string().optional(),
    productId: z.string().optional(),
    isWelcome: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const dateStr = `${data.year}-${data.month.padStart(2, "0")}-${data.day.padStart(2, "0")}T${data.time}`;
    const expiresAt = new Date(dateStr);

    if (Number.isNaN(expiresAt.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["day"],
        message: "La fecha de vencimiento no es válida",
      });
    } else if (expiresAt <= new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["day"],
        message: "La fecha de vencimiento debe estar en el futuro",
      });
    }

    if (data.targetType === "CATEGORY" && !data.categoryId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["categoryId"],
        message: "Selecciona una categoría",
      });
    }

    if (data.targetType === "BRAND" && !data.brandId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["brandId"],
        message: "Selecciona una marca",
      });
    }

    if (
      data.targetType === "CATEGORY_AND_BRAND" &&
      (!data.categoryId || !data.brandId)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["categoryId"],
        message: "Debes seleccionar categoría y marca",
      });
    }

    if (data.targetType === "PRODUCT" && !data.productId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["productId"],
        message: "Debes seleccionar un producto",
      });
    }

    if (data.isWelcome && data.maxUsesPerUser !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["maxUsesPerUser"],
        message: "Un cupón de bienvenida debe tener exactamente 1 uso por usuario",
      });
    }
  });

export const couponCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Ingresa un código")
    .refine(
      (value) => /^[A-Z0-9]+$/.test(value),
      "Solo se permiten letras mayúsculas y números",
    ),
});

export type CouponFormData = z.infer<typeof couponFormSchema>;
