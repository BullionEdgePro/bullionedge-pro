-- AlterTable
ALTER TABLE "shop_settings" ADD COLUMN     "tabbyEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "tamaraEnabled" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "layawayMonths" SET DEFAULT 6;
