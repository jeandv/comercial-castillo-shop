import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Debe ser un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: z.string().email('Debe ser un correo electrónico válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;

export const registrationOtpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'El código debe tener 6 dígitos'),
});

export type RegistrationOtpFormData = z.infer<typeof registrationOtpSchema>;
