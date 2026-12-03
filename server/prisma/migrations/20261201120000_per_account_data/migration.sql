ALTER TABLE "Product" ADD COLUMN "userId" INTEGER;
ALTER TABLE "ActivityLog" ADD COLUMN "userId" INTEGER;
ALTER TABLE "Sale" ADD COLUMN "userId" INTEGER;
ALTER TABLE "AdminSetting" DROP CONSTRAINT "AdminSetting_pkey";
ALTER TABLE "AdminSetting" ADD COLUMN "id" SERIAL NOT NULL;
ALTER TABLE "AdminSetting" ADD COLUMN "userId" INTEGER;
ALTER TABLE "AdminSetting" ADD CONSTRAINT "AdminSetting_pkey" PRIMARY KEY ("id");

DROP INDEX IF EXISTS "Product_name_key";
CREATE UNIQUE INDEX "Product_userId_name_key" ON "Product"("userId", "name");
CREATE INDEX "ActivityLog_userId_idx" ON "ActivityLog"("userId");
CREATE INDEX "Sale_userId_idx" ON "Sale"("userId");
CREATE UNIQUE INDEX "AdminSetting_userId_key_key" ON "AdminSetting"("userId", "key");

ALTER TABLE "Product" ADD CONSTRAINT "Product_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AdminSetting" ADD CONSTRAINT "AdminSetting_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

UPDATE "Product" SET "userId" = (SELECT "id" FROM "User" ORDER BY "id" LIMIT 1)
  WHERE "userId" IS NULL AND EXISTS (SELECT 1 FROM "User");
UPDATE "ActivityLog" SET "userId" = (SELECT "id" FROM "User" ORDER BY "id" LIMIT 1)
  WHERE "userId" IS NULL AND EXISTS (SELECT 1 FROM "User");
UPDATE "Sale" SET "userId" = (SELECT "id" FROM "User" ORDER BY "id" LIMIT 1)
  WHERE "userId" IS NULL AND EXISTS (SELECT 1 FROM "User");
UPDATE "AdminSetting" SET "userId" = (SELECT "id" FROM "User" ORDER BY "id" LIMIT 1)
  WHERE "userId" IS NULL AND EXISTS (SELECT 1 FROM "User");
