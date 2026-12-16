ALTER TABLE "partners" ADD COLUMN "publicSlug" TEXT;
ALTER TABLE "partners" ADD COLUMN "publicStoreName" TEXT;
ALTER TABLE "partners" ADD COLUMN "publicDescription" TEXT;
ALTER TABLE "partners" ADD COLUMN "publicLogoStorageKey" TEXT;

UPDATE "partners"
SET "publicSlug" = COALESCE(
  NULLIF(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER("businessName"), '[^a-z0-9]+', '-', 'g')), ''),
  'store'
) || '-' || SUBSTRING(MD5("id") FROM 1 FOR 8);

ALTER TABLE "partners" ALTER COLUMN "publicSlug" SET NOT NULL;
CREATE UNIQUE INDEX "partners_publicSlug_key" ON "partners"("publicSlug");
ALTER TABLE "partners" ADD CONSTRAINT "partners_public_slug_check" CHECK ("publicSlug" ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$');

ALTER TABLE "product_categories" ADD COLUMN "iconKey" TEXT;
ALTER TABLE "product_categories" ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "product_categories" ADD COLUMN "archivedAt" TIMESTAMP(3);

CREATE INDEX "idx_product_categories_public" ON "product_categories"("status","archivedAt","isFeatured","sortOrder");

INSERT INTO "permissions" ("id","code","description") VALUES
  ('phase6j-product-category-manage','product-category:manage','Manage product categories')
ON CONFLICT ("code") DO UPDATE SET "description" = EXCLUDED."description";
INSERT INTO "role_permissions" ("roleId","permissionId")
SELECT r."id",p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."code" IN ('PRODUCT_ADMIN','ADMIN','SUPER_ADMIN') AND p."code" = 'product-category:manage'
ON CONFLICT DO NOTHING;
