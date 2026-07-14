/*
  Warnings:

  - You are about to drop the column `size` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `gender` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `sizes` on the `Product` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Product_gender_idx";

-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "size",
ADD COLUMN     "variantOptions" JSONB;

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "gender",
DROP COLUMN "sizes",
ADD COLUMN     "attributes" JSONB NOT NULL DEFAULT '{}';

-- DropEnum
DROP TYPE "Gender";

-- DropEnum
DROP TYPE "Size";
