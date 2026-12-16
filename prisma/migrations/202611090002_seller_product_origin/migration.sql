-- Nullable and additive; existing products and permissions are unchanged.
ALTER TABLE "products" ADD COLUMN "originProvince" TEXT, ADD COLUMN "originDescription" TEXT;
CREATE INDEX "products_originProvince_approvalStatus_publicationStatus_idx" ON "products"("originProvince", "approvalStatus", "publicationStatus");
-- Rollback application code first; retain nullable columns so existing origin data is not lost.
