-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "apartment" TEXT,
ADD COLUMN     "doorCode" TEXT,
ADD COLUMN     "entrance" TEXT,
ADD COLUMN     "floor" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "yandexClaimId" TEXT,
ADD COLUMN     "yandexStatus" TEXT;

