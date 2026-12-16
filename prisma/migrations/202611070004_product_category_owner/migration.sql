-- Narrow additive change only; existing global categories keep NULL ownership.
ALTER TABLE "product_categories" ADD COLUMN "ownerPartnerId" TEXT;
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_ownerPartnerId_fkey" FOREIGN KEY ("ownerPartnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "product_categories_ownerPartnerId_status_idx" ON "product_categories"("ownerPartnerId", "status");
