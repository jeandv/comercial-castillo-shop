ALTER TABLE "Notification" ADD COLUMN "isDeleted" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Notification_userId_isDeleted_idx" ON "Notification"("userId", "isDeleted");
