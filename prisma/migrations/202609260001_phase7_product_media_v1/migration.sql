-- PREPARE ONLY. Never apply this migration without separate Owner approval.
-- Existing ProductMedia and OrderItem rows remain valid; their asset references are nullable.
ALTER TABLE "product_media"
  ADD COLUMN "mediaAssetId" UUID,
  ADD COLUMN "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "archivedAt" TIMESTAMP(3),
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "order_items" ADD COLUMN "imageMediaAssetId" UUID;

CREATE INDEX "product_media_productId_archivedAt_sortOrder_idx"
  ON "product_media"("productId", "archivedAt", "sortOrder");
CREATE INDEX "product_media_mediaAssetId_idx" ON "product_media"("mediaAssetId");
CREATE INDEX "order_items_imageMediaAssetId_idx" ON "order_items"("imageMediaAssetId");

-- Partial unique index is the authoritative cross-request/concurrent primary invariant.
CREATE UNIQUE INDEX "product_media_one_active_primary_per_product"
  ON "product_media"("productId") WHERE "isPrimary" = true AND "archivedAt" IS NULL;

ALTER TABLE "product_media" ADD CONSTRAINT "product_media_mediaAssetId_fkey"
  FOREIGN KEY ("mediaAssetId") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_imageMediaAssetId_fkey"
  FOREIGN KEY ("imageMediaAssetId") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
