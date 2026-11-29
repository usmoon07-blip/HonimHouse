-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "deliveryAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "boxPrice" INTEGER,
ADD COLUMN     "portionSize" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "trayPrice" INTEGER;

