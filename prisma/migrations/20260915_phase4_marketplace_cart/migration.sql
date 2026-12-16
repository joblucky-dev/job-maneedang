CREATE TYPE "CartStatus" AS ENUM ('ACTIVE','MERGED','EXPIRED');
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE "member_wishlist_items" (
  "id" UUID NOT NULL, "memberId" TEXT NOT NULL, "productId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "member_wishlist_items_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "carts" (
  "id" UUID NOT NULL, "memberId" TEXT, "anonymousTokenHash" TEXT,
  "status" "CartStatus" NOT NULL DEFAULT 'ACTIVE', "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "carts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "cart_exactly_one_owner" CHECK (("memberId" IS NOT NULL)::int + ("anonymousTokenHash" IS NOT NULL)::int = 1)
);
CREATE TABLE "cart_items" (
  "id" UUID NOT NULL, "cartId" UUID NOT NULL, "skuId" UUID NOT NULL, "quantity" INTEGER NOT NULL,
  "lastCalculatedPrice" DECIMAL(18,2), "lastPricingPolicyVersion" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id"), CONSTRAINT "cart_item_quantity_positive" CHECK ("quantity">0)
);

CREATE UNIQUE INDEX "member_wishlist_items_memberId_productId_key" ON "member_wishlist_items"("memberId","productId");
CREATE INDEX "member_wishlist_items_memberId_createdAt_idx" ON "member_wishlist_items"("memberId","createdAt");
CREATE UNIQUE INDEX "carts_anonymousTokenHash_key" ON "carts"("anonymousTokenHash");
CREATE UNIQUE INDEX "carts_single_active_member" ON "carts"("memberId") WHERE "status"='ACTIVE' AND "memberId" IS NOT NULL;
CREATE INDEX "carts_memberId_status_updatedAt_idx" ON "carts"("memberId","status","updatedAt");
CREATE INDEX "carts_anonymousTokenHash_status_expiresAt_idx" ON "carts"("anonymousTokenHash","status","expiresAt");
CREATE INDEX "carts_expiresAt_status_idx" ON "carts"("expiresAt","status");
CREATE UNIQUE INDEX "cart_items_cartId_skuId_key" ON "cart_items"("cartId","skuId");
CREATE INDEX "cart_items_cartId_createdAt_idx" ON "cart_items"("cartId","createdAt");
CREATE INDEX "cart_items_skuId_idx" ON "cart_items"("skuId");
CREATE INDEX "marketplace_products_visibility_idx" ON "products"("approvalStatus","publicationStatus","status","updatedAt");
CREATE INDEX "marketplace_skus_status_product_idx" ON "product_skus"("status","productId");
CREATE INDEX "marketplace_inventory_available_idx" ON "inventory_balances"("skuId","available");
CREATE INDEX "marketplace_products_name_trgm_idx" ON "products" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "marketplace_brands_name_trgm_idx" ON "brands" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "marketplace_skus_code_trgm_idx" ON "product_skus" USING GIN ("skuCode" gin_trgm_ops);

ALTER TABLE "member_wishlist_items" ADD CONSTRAINT "member_wishlist_items_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "member_wishlist_items" ADD CONSTRAINT "member_wishlist_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "carts" ADD CONSTRAINT "carts_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "carts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
