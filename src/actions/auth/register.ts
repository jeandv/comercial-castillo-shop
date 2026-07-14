'use server';

import bcryptjs from 'bcryptjs';
import { randomInt } from 'crypto';
import { z } from 'zod';

import prisma from '@/lib/prisma';
import { RegistrationOtpEmail } from '@/lib/email/templates';
import { getEmailFromAddress, getEmailTransporter } from '@/lib/email/transporter';

const OTP_LENGTH = 6;
const OTP_EXPIRES_MINUTES = 10;
const OTP_RESEND_SECONDS = 60;
const OTP_MAX_ATTEMPTS = 5;

const registerSchema = z.object({
  name: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede superar 100 caracteres')
    .trim(),
  email: z.string()
    .email('Email inválido')
    .max(255, 'Email demasiado largo')
    .toLowerCase(),
  password: z.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(100, 'La contraseña no puede superar 100 caracteres'),
});

const emailSchema = z.object({
  email: z.string().email('Email inválido').max(255).toLowerCase(),
});

const verifyOtpSchema = z.object({
  email: z.string().email('Email inválido').max(255).toLowerCase(),
  otp: z.string()
    .trim()
    .regex(/^\d{6}$/, 'El código debe tener 6 dígitos'),
});

const addMinutes = (date: Date, minutes: number) =>
  new Date(date.getTime() + minutes * 60 * 1000);

const addSeconds = (date: Date, seconds: number) =>
  new Date(date.getTime() + seconds * 1000);

const generateOtp = () =>
  randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, '0');

const sendRegistrationOtpEmail = async (email: string, name: string, otp: string) => {
  const transporter = getEmailTransporter();
  const html = RegistrationOtpEmail({
    name,
    otp,
    expiresInMinutes: OTP_EXPIRES_MINUTES,
  });

  await transporter.sendMail({
    from: getEmailFromAddress('My Shop'),
    to: email,
    subject: '[My Shop] Código de verificación para tu registro',
    html,
  });
};

const createWelcomeCouponNotification = async (userId: string) => {
  const welcomeCoupon = await prisma.coupon.findFirst({
    where: { isWelcome: true, isActive: true },
  });

  if (!welcomeCoupon) return null;

  await prisma.notification.create({
    data: {
      userId,
      type: 'COUPON',
      title: '¡Felicidades! Aquí tienes tu cupón de bienvenida activado',
      message: `El cupón ${welcomeCoupon.code} te da ${welcomeCoupon.discountPercentage}% OFF. ${welcomeCoupon.targetType === 'ALL' ? 'Aplica a toda la tienda' : 'Aplica a los productos seleccionados'}. ¡Aprovéchalo!`,
      link: '/checkout',
    },
  });

  return welcomeCoupon.code;
};

export const requestRegistrationOtp = async (name: string, email: string, password: string) => {
  const parsed = registerSchema.safeParse({ name, email, password });
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? 'Datos inválidos';
    return { ok: false, message: firstError };
  }

  const { name: safeName, email: safeEmail, password: safePassword } = parsed.data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: safeEmail },
      select: { id: true },
    });

    if (existingUser) {
      return { ok: false, message: 'Ya existe una cuenta con ese email' };
    }

    const now = new Date();
    const currentPending = await prisma.pendingRegistration.findUnique({
      where: { email: safeEmail },
      select: { resendAvailableAt: true },
    });

    if (currentPending && currentPending.resendAvailableAt > now) {
      const seconds = Math.ceil((currentPending.resendAvailableAt.getTime() - now.getTime()) / 1000);
      return {
        ok: false,
        message: `Espera ${seconds} segundos antes de solicitar otro código`,
        retryAfterSeconds: seconds,
      };
    }

    const otp = generateOtp();

    await prisma.pendingRegistration.upsert({
      where: { email: safeEmail },
      update: {
        name: safeName,
        passwordHash: bcryptjs.hashSync(safePassword, 12),
        otpHash: bcryptjs.hashSync(otp, 12),
        attempts: 0,
        expiresAt: addMinutes(now, OTP_EXPIRES_MINUTES),
        resendAvailableAt: addSeconds(now, OTP_RESEND_SECONDS),
      },
      create: {
        name: safeName,
        email: safeEmail,
        passwordHash: bcryptjs.hashSync(safePassword, 12),
        otpHash: bcryptjs.hashSync(otp, 12),
        expiresAt: addMinutes(now, OTP_EXPIRES_MINUTES),
        resendAvailableAt: addSeconds(now, OTP_RESEND_SECONDS),
      },
    });

    await sendRegistrationOtpEmail(safeEmail, safeName, otp);

    await prisma.pendingRegistration.deleteMany({
      where: { expiresAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });

    return {
      ok: true,
      message: 'Te enviamos un código de verificación a tu correo',
      email: safeEmail,
      expiresInMinutes: OTP_EXPIRES_MINUTES,
      resendAfterSeconds: OTP_RESEND_SECONDS,
    };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.error('[requestRegistrationOtp]', error);
    return { ok: false, message: 'No se pudo enviar el código de verificación' };
  }
};

export const resendRegistrationOtp = async (email: string) => {
  const parsed = emailSchema.safeParse({ email });
  if (!parsed.success) {
    return { ok: false, message: 'Email inválido' };
  }

  const safeEmail = parsed.data.email;

  try {
    const pending = await prisma.pendingRegistration.findUnique({
      where: { email: safeEmail },
      select: { name: true, resendAvailableAt: true },
    });

    if (!pending) {
      return { ok: false, message: 'Primero completa tus datos de registro' };
    }

    const now = new Date();
    if (pending.resendAvailableAt > now) {
      const seconds = Math.ceil((pending.resendAvailableAt.getTime() - now.getTime()) / 1000);
      return {
        ok: false,
        message: `Espera ${seconds} segundos antes de reenviar el código`,
        retryAfterSeconds: seconds,
      };
    }

    const otp = generateOtp();

    await prisma.pendingRegistration.update({
      where: { email: safeEmail },
      data: {
        otpHash: bcryptjs.hashSync(otp, 12),
        attempts: 0,
        expiresAt: addMinutes(now, OTP_EXPIRES_MINUTES),
        resendAvailableAt: addSeconds(now, OTP_RESEND_SECONDS),
      },
    });

    await sendRegistrationOtpEmail(safeEmail, pending.name, otp);

    return {
      ok: true,
      message: 'Te reenviamos un nuevo código',
      resendAfterSeconds: OTP_RESEND_SECONDS,
      expiresInMinutes: OTP_EXPIRES_MINUTES,
    };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.error('[resendRegistrationOtp]', error);
    return { ok: false, message: 'No se pudo reenviar el código' };
  }
};

export const verifyRegistrationOtp = async (email: string, otp: string) => {
  const parsed = verifyOtpSchema.safeParse({ email, otp });
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? 'Código inválido';
    return { ok: false, message: firstError };
  }

  const { email: safeEmail, otp: safeOtp } = parsed.data;

  try {
    const pending = await prisma.pendingRegistration.findUnique({
      where: { email: safeEmail },
    });

    if (!pending) {
      return { ok: false, message: 'No encontramos una verificación pendiente para este correo' };
    }

    if (pending.expiresAt < new Date()) {
      await prisma.pendingRegistration.delete({ where: { email: safeEmail } });
      return { ok: false, message: 'El código venció. Solicita uno nuevo para registrarte.' };
    }

    if (pending.attempts >= OTP_MAX_ATTEMPTS) {
      await prisma.pendingRegistration.delete({ where: { email: safeEmail } });
      return { ok: false, message: 'Superaste los intentos permitidos. Inicia el registro nuevamente.' };
    }

    const validOtp = bcryptjs.compareSync(safeOtp, pending.otpHash);

    if (!validOtp) {
      const attempts = pending.attempts + 1;
      await prisma.pendingRegistration.update({
        where: { email: safeEmail },
        data: { attempts },
      });

      const remaining = Math.max(OTP_MAX_ATTEMPTS - attempts, 0);
      return {
        ok: false,
        message: remaining > 0
          ? `Código incorrecto. Te quedan ${remaining} intentos.`
          : 'Código incorrecto. Inicia el registro nuevamente.',
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { email: safeEmail },
        select: { id: true },
      });

      if (existingUser) {
        await tx.pendingRegistration.delete({ where: { email: safeEmail } });
        return { alreadyExists: true as const };
      }

      const user = await tx.user.create({
        data: {
          name: pending.name,
          email: pending.email,
          password: pending.passwordHash,
          emailVerified: new Date(),
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      await tx.pendingRegistration.delete({ where: { email: safeEmail } });

      return { alreadyExists: false as const, user };
    });

    if (result.alreadyExists) {
      return { ok: false, message: 'Ya existe una cuenta con ese email' };
    }

    const welcomeCoupon = await createWelcomeCouponNotification(result.user.id);

    return {
      ok: true,
      user: result.user,
      welcomeCoupon,
      message: 'Usuario verificado y creado',
    };
  } catch (error: any) {
    if (process.env.NODE_ENV === 'development') console.error('[verifyRegistrationOtp]', error);

    if (error?.code === 'P2002') {
      return { ok: false, message: 'Ya existe una cuenta con ese email' };
    }

    return { ok: false, message: 'No se pudo verificar el código' };
  }
};

export const registerUser = async () => {
  return {
    ok: false,
    message: 'El registro ahora requiere verificación por código OTP',
  };
};
