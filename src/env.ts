/**
 * Security C7: Validación de variables de entorno al startup.
 *
 * Si falta una variable crítica, la app NO arranca — falla rápido y claro
 * en lugar de crashear en producción cuando se intenta usar la variable.
 *
 * También previene que variables server-only se exponga en cliente:
 * - server: solo disponibles en el servidor
 * - client: prefijo NEXT_PUBLIC_ → visibles en el browser
 */
import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  /**
   * Variables de servidor — NUNCA expuestas al cliente.
   */
  server: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

    // Base de datos
    DATABASE_URL: z.string().url('DATABASE_URL debe ser una URL válida'),

    // NextAuth
    AUTH_SECRET: z.string().min(32, 'AUTH_SECRET debe tener al menos 32 caracteres'),

    // PayPal (server-side secrets)
    PAYPAL_SECRET: z.string().min(1, 'PAYPAL_SECRET requerido').optional(),
    PAYPAL_OAUTH_URL: z.string().url().optional(),
    PAYPAL_ORDERS_URL: z.string().url().optional(),

    // Binance Pay (server-side secrets)
    BINANCE_PAY_API_KEY: z.string().min(1).optional(),
    BINANCE_PAY_SECRET_KEY: z.string().min(1).optional(),
    BINANCE_PAY_API_HOST: z.string().url().optional(),
    BINANCE_PAY_WEBHOOK_PUBLIC_KEY: z.string().min(1).optional(),
    APP_URL: z.string().url().optional(),

    // Pago Movil C2P (server-side secrets)
    C2P_PROVIDER: z.enum(["MOCK", "VESVANK", "CUSTOM"]).optional(),
    C2P_API_BASE_URL: z.string().url().optional(),
    C2P_API_KEY: z.string().min(1).optional(),
    C2P_API_SECRET: z.string().min(1).optional(),
    C2P_MERCHANT_ID: z.string().min(1).optional(),
    C2P_COMMERCE_PHONE: z.string().min(1).optional(),
    C2P_COMMERCE_BANK_CODE: z.string().min(4).optional(),

    // ImageKit (storage + CDN de imágenes)
    IMAGEKIT_PUBLIC_KEY: z.string().min(1, 'IMAGEKIT_PUBLIC_KEY requerido'),
    IMAGEKIT_PRIVATE_KEY: z.string().min(1, 'IMAGEKIT_PRIVATE_KEY requerido'),
    IMAGEKIT_URL_ENDPOINT: z.string().url('IMAGEKIT_URL_ENDPOINT debe ser una URL válida'),
  },

  /**
   * Variables de cliente — prefijo NEXT_PUBLIC_ → visibles en el browser.
   * NUNCA colocar secretos aquí.
   */
  client: {
    // PayPal client ID (es público por diseño — va en el SDK del browser)
    NEXT_PUBLIC_PAYPAL_CLIENT_ID: z.string().min(1).optional(),
  },

  /**
   * Mapeo de process.env → variables tipadas.
   * Necesario para que @t3-oss/env-nextjs funcione en Edge Runtime y RSC.
   */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    PAYPAL_SECRET: process.env.PAYPAL_SECRET,
    PAYPAL_OAUTH_URL: process.env.PAYPAL_OAUTH_URL,
    PAYPAL_ORDERS_URL: process.env.PAYPAL_ORDERS_URL,
    BINANCE_PAY_API_KEY: process.env.BINANCE_PAY_API_KEY,
    BINANCE_PAY_SECRET_KEY: process.env.BINANCE_PAY_SECRET_KEY,
    BINANCE_PAY_API_HOST: process.env.BINANCE_PAY_API_HOST,
    BINANCE_PAY_WEBHOOK_PUBLIC_KEY: process.env.BINANCE_PAY_WEBHOOK_PUBLIC_KEY,
    APP_URL: process.env.APP_URL,
    C2P_PROVIDER: process.env.C2P_PROVIDER,
    C2P_API_BASE_URL: process.env.C2P_API_BASE_URL,
    C2P_API_KEY: process.env.C2P_API_KEY,
    C2P_API_SECRET: process.env.C2P_API_SECRET,
    C2P_MERCHANT_ID: process.env.C2P_MERCHANT_ID,
    C2P_COMMERCE_PHONE: process.env.C2P_COMMERCE_PHONE,
    C2P_COMMERCE_BANK_CODE: process.env.C2P_COMMERCE_BANK_CODE,
    IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY,
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
    IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT,
    NEXT_PUBLIC_PAYPAL_CLIENT_ID: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
  },

  /**
   * En test/CI podemos tener env vars vacías — no forzar validación.
   * En producción siempre validar.
   */
  skipValidation: process.env.SKIP_ENV_VALIDATION === '1',

  /**
   * Trata las strings vacías en .env ("VAR=") como undefined.
   * Evita errores en variables .optional() como PayPal.
   */
  emptyStringAsUndefined: true,
});
