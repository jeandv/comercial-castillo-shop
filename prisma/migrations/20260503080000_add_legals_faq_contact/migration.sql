-- CreateTable
CREATE TABLE "LegalPage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegalPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqCategory" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaqCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqItem" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaqItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "emailError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LegalPage_slug_key" ON "LegalPage"("slug");

-- CreateIndex
CREATE INDEX "LegalPage_slug_idx" ON "LegalPage"("slug");

-- CreateIndex
CREATE INDEX "LegalPage_isPublished_idx" ON "LegalPage"("isPublished");

-- CreateIndex
CREATE INDEX "FaqCategory_order_idx" ON "FaqCategory"("order");

-- CreateIndex
CREATE INDEX "FaqCategory_isPublished_idx" ON "FaqCategory"("isPublished");

-- CreateIndex
CREATE INDEX "FaqItem_categoryId_order_idx" ON "FaqItem"("categoryId", "order");

-- CreateIndex
CREATE INDEX "FaqItem_isPublished_idx" ON "FaqItem"("isPublished");

-- CreateIndex
CREATE INDEX "ContactMessage_isRead_createdAt_idx" ON "ContactMessage"("isRead", "createdAt");

-- CreateIndex
CREATE INDEX "ContactMessage_createdAt_idx" ON "ContactMessage"("createdAt");

-- AddForeignKey
ALTER TABLE "FaqItem" ADD CONSTRAINT "FaqItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "FaqCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed baseline legal pages and contact settings.
INSERT INTO "LegalPage" ("id", "slug", "title", "content", "metaTitle", "metaDescription", "isPublished", "createdAt", "updatedAt")
VALUES
  ('legal-politicas-envio', 'politicas-envio', 'Politicas de envio', '<p>Contenido pendiente para Politicas de envio.</p>', 'Politicas de envio | JeandvShop', 'Consulta los tiempos, condiciones y metodos de envio disponibles.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('legal-terminos-condiciones', 'terminos-condiciones', 'Terminos y condiciones', '<p>Contenido pendiente para Terminos y condiciones.</p>', 'Terminos y condiciones | JeandvShop', 'Conoce las condiciones de compra, uso del sitio y responsabilidades.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('legal-politica-privacidad', 'politica-privacidad', 'Politica de privacidad', '<p>Contenido pendiente para Politica de privacidad.</p>', 'Politica de privacidad | JeandvShop', 'Informacion sobre el tratamiento y proteccion de tus datos personales.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('legal-politicas-devolucion', 'politicas-devolucion', 'Politicas de devolucion', '<p>Contenido pendiente para Politicas de devolucion.</p>', 'Politicas de devolucion | JeandvShop', 'Revisa las condiciones para cambios, garantias y devoluciones.', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO "SystemSetting" ("key", "value", "createdAt", "updatedAt")
VALUES
  ('contact_email', 'contacto@jeandvshop.com', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('contact_whatsapp_phone', '584120000000', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('contact_whatsapp_message', 'Hola, quiero hacer una consulta sobre JeandvShop.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
