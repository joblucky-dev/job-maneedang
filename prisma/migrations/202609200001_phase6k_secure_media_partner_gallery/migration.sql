CREATE TYPE "MediaProcessingStatus" AS ENUM ('PENDING','PROCESSING','READY','FAILED');
CREATE TYPE "MediaScanStatus" AS ENUM ('PENDING','CLEAN','INFECTED','ERROR','NOT_CONFIGURED');
CREATE TYPE "MediaModerationStatus" AS ENUM ('PENDING','APPROVED','HIDDEN','REJECTED');
CREATE TYPE "PartnerShopMediaRole" AS ENUM ('COVER','GALLERY');

CREATE TABLE "media_assets" (
  "id" UUID NOT NULL,
  "ownerUserId" TEXT NOT NULL,
  "storageProvider" TEXT NOT NULL,
  "quarantineKey" TEXT,
  "variants" JSONB,
  "originalFilename" TEXT NOT NULL,
  "originalMimeType" TEXT,
  "detectedMimeType" TEXT NOT NULL,
  "byteSize" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "checksumSha256" TEXT NOT NULL,
  "processingStatus" "MediaProcessingStatus" NOT NULL DEFAULT 'PENDING',
  "scanStatus" "MediaScanStatus" NOT NULL DEFAULT 'PENDING',
  "moderationStatus" "MediaModerationStatus" NOT NULL DEFAULT 'PENDING',
  "processingError" TEXT,
  "moderationReason" TEXT,
  "moderatedById" TEXT,
  "moderatedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "archivedAt" TIMESTAMP(3),
  CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "media_assets_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "media_assets_moderatedById_fkey" FOREIGN KEY ("moderatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "media_assets_positive_size" CHECK ("byteSize" > 0),
  CONSTRAINT "media_assets_positive_dimensions" CHECK (("width" IS NULL AND "height" IS NULL) OR ("width" > 0 AND "height" > 0))
);

CREATE TABLE "partner_shop_media" (
  "id" UUID NOT NULL,
  "shopId" UUID NOT NULL,
  "mediaAssetId" UUID NOT NULL,
  "role" "PartnerShopMediaRole" NOT NULL DEFAULT 'GALLERY',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "archivedAt" TIMESTAMP(3),
  CONSTRAINT "partner_shop_media_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "partner_shop_media_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "partner_shops"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "partner_shop_media_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "partner_shop_media_sort_order_nonnegative" CHECK ("sortOrder" >= 0),
  CONSTRAINT "partner_shop_media_shop_asset_key" UNIQUE ("shopId","mediaAssetId")
);

CREATE INDEX "idx_media_assets_moderation_queue" ON "media_assets"("processingStatus","scanStatus","moderationStatus","createdAt");
CREATE INDEX "idx_media_assets_owner" ON "media_assets"("ownerUserId","createdAt");
CREATE INDEX "idx_media_assets_checksum" ON "media_assets"("checksumSha256");
CREATE INDEX "idx_partner_shop_media_active_order" ON "partner_shop_media"("shopId","archivedAt","sortOrder");
CREATE INDEX "idx_partner_shop_media_asset" ON "partner_shop_media"("mediaAssetId");
CREATE UNIQUE INDEX "uq_partner_shop_media_effective_cover" ON "partner_shop_media"("shopId") WHERE "role"='COVER' AND "archivedAt" IS NULL;

INSERT INTO "permissions" ("id","code","description") VALUES
  ('phase6k-media-moderate','media:moderate','Moderate uploaded media')
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "role_permissions" ("roleId","permissionId")
SELECT r."id",p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."code" IN ('PARTNER_ADMIN','ADMIN','SUPER_ADMIN') AND p."code"='media:moderate'
ON CONFLICT DO NOTHING;
