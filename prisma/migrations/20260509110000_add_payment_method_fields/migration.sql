-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CARD', 'PAYPAL', 'WHATSAPP');

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('PAYPAL', 'MANUAL');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PROCESSING', 'PAID', 'FAILED', 'CANCELED');

-- AlterTable
ALTER TABLE "Order"
ADD COLUMN "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'WHATSAPP',
ADD COLUMN "paymentProvider" "PaymentProvider" NOT NULL DEFAULT 'MANUAL',
ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN "providerOrderId" TEXT,
ADD COLUMN "providerCaptureId" TEXT,
ADD COLUMN "paymentError" TEXT;

-- Backfill paid orders created before explicit payment status tracking.
UPDATE "Order"
SET "paymentStatus" = 'PAID'
WHERE "isPaid" = true;
