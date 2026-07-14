-- CreateEnum
CREATE TYPE "FooterSectionKey" AS ENUM ('SHOP', 'CATEGORIES', 'BRANDS', 'HELP', 'LEGAL', 'CONTACT');

-- CreateEnum
CREATE TYPE "FooterLinkType" AS ENUM ('INTERNAL', 'EXTERNAL', 'CATEGORY', 'BRAND', 'LEGAL_PAGE');

-- CreateEnum
CREATE TYPE "FooterSocialPlatform" AS ENUM ('INSTAGRAM', 'FACEBOOK', 'TIKTOK', 'X', 'YOUTUBE', 'WHATSAPP', 'TELEGRAM', 'EMAIL', 'LINKEDIN');

-- CreateTable
CREATE TABLE "FooterSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FooterSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "FooterSection" (
    "id" TEXT NOT NULL,
    "key" "FooterSectionKey" NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FooterSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FooterLink" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "type" "FooterLinkType" NOT NULL DEFAULT 'INTERNAL',
    "referenceId" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "opensInNewTab" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FooterLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FooterSocialLink" (
    "id" TEXT NOT NULL,
    "platform" "FooterSocialPlatform" NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "iconUrl" TEXT,
    "cloudinaryPublicId" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "opensInNewTab" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FooterSocialLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FooterSection_key_key" ON "FooterSection"("key");

-- CreateIndex
CREATE INDEX "FooterSection_isActive_order_idx" ON "FooterSection"("isActive", "order");

-- CreateIndex
CREATE INDEX "FooterSection_order_idx" ON "FooterSection"("order");

-- CreateIndex
CREATE INDEX "FooterLink_sectionId_order_idx" ON "FooterLink"("sectionId", "order");

-- CreateIndex
CREATE INDEX "FooterLink_isActive_idx" ON "FooterLink"("isActive");

-- CreateIndex
CREATE INDEX "FooterSocialLink_isActive_order_idx" ON "FooterSocialLink"("isActive", "order");

-- CreateIndex
CREATE INDEX "FooterSocialLink_order_idx" ON "FooterSocialLink"("order");

-- AddForeignKey
ALTER TABLE "FooterLink" ADD CONSTRAINT "FooterLink_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "FooterSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed fixed footer sections and default footer copy.
INSERT INTO "FooterSection" ("id", "key", "title", "order", "isActive", "createdAt", "updatedAt")
VALUES
  ('footer-section-shop', 'SHOP', 'Tienda', 0, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('footer-section-categories', 'CATEGORIES', 'Categorias', 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('footer-section-brands', 'BRANDS', 'Marcas', 2, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('footer-section-help', 'HELP', 'Ayuda', 3, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('footer-section-legal', 'LEGAL', 'Legal', 4, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('footer-section-contact', 'CONTACT', 'Contacto', 5, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO "FooterSetting" ("key", "value", "createdAt", "updatedAt")
VALUES
  ('brand_name', 'JEANDV Shop', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('brand_description', 'Tecnologia, estilo y productos seleccionados para comprar de forma simple y segura.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('copyright_text', 'Todos los derechos reservados.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('developer_credit', 'Construido por jeanrondon.dev', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('contact_heading', 'Atencion al cliente', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('contact_address', '', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('contact_schedule', '', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
