ALTER TYPE "CartStatus" ADD VALUE 'CHECKED_OUT';
ALTER TYPE "RankChangeSource" ADD VALUE 'LEGACY_ACTIVATION';

CREATE TYPE "CartType" AS ENUM ('GENERAL', 'POSITION_UPGRADE', 'LEGACY_ACTIVATION');
CREATE TYPE "LegacyMemberRecordStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'CLAIMED');
CREATE TYPE "LegacyMemberApplicationStatus" AS ENUM ('PENDING_ACTIVATION', 'CHECKOUT_CREATED', 'ACTIVATED', 'CANCELLED');

CREATE TABLE "legacy_member_records" (
  "id" UUID NOT NULL,
  "memberCodeCiphertext" TEXT NOT NULL,
  "memberCodeLookupHash" TEXT NOT NULL,
  "memberCodeMasked" TEXT NOT NULL,
  "fullNameCiphertext" TEXT NOT NULL,
  "fullNameLookupHash" TEXT NOT NULL,
  "phoneCiphertext" TEXT NOT NULL,
  "phoneLookupHash" TEXT NOT NULL,
  "phoneMasked" TEXT NOT NULL,
  "oldPosition" "MemberCommerceTier" NOT NULL,
  "status" "LegacyMemberRecordStatus" NOT NULL DEFAULT 'ACTIVE',
  "sourceReference" TEXT,
  "importedById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "legacy_member_records_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "legacy_member_records_memberCodeLookupHash_key" ON "legacy_member_records"("memberCodeLookupHash");
CREATE UNIQUE INDEX "legacy_member_records_sourceReference_key" ON "legacy_member_records"("sourceReference");
CREATE INDEX "idx_legacy_member_phone" ON "legacy_member_records"("phoneLookupHash", "status");
CREATE INDEX "idx_legacy_member_identity" ON "legacy_member_records"("fullNameLookupHash", "oldPosition", "status");
ALTER TABLE "legacy_member_records" ADD CONSTRAINT "legacy_member_records_importedById_fkey" FOREIGN KEY ("importedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "legacy_member_verifications" (
  "id" UUID NOT NULL,
  "legacyRecordId" UUID NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "legacy_member_verifications_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "legacy_member_verifications_tokenHash_key" ON "legacy_member_verifications"("tokenHash");
CREATE INDEX "idx_legacy_verification_record" ON "legacy_member_verifications"("legacyRecordId", "expiresAt");
ALTER TABLE "legacy_member_verifications" ADD CONSTRAINT "legacy_member_verifications_legacyRecordId_fkey" FOREIGN KEY ("legacyRecordId") REFERENCES "legacy_member_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "legacy_member_applications" (
  "id" UUID NOT NULL,
  "legacyRecordId" UUID NOT NULL,
  "memberId" TEXT,
  "accessTokenHash" TEXT NOT NULL,
  "requiredPv" DECIMAL(18,2) NOT NULL,
  "status" "LegacyMemberApplicationStatus" NOT NULL DEFAULT 'PENDING_ACTIVATION',
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "activatedAt" TIMESTAMP(3),
  "cancelledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "legacy_member_applications_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "legacy_member_applications_legacyRecordId_key" ON "legacy_member_applications"("legacyRecordId");
CREATE UNIQUE INDEX "legacy_member_applications_memberId_key" ON "legacy_member_applications"("memberId");
CREATE UNIQUE INDEX "legacy_member_applications_accessTokenHash_key" ON "legacy_member_applications"("accessTokenHash");
CREATE INDEX "idx_legacy_applications_status" ON "legacy_member_applications"("status", "submittedAt");
ALTER TABLE "legacy_member_applications" ADD CONSTRAINT "legacy_member_applications_legacyRecordId_fkey" FOREIGN KEY ("legacyRecordId") REFERENCES "legacy_member_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "legacy_member_applications" ADD CONSTRAINT "legacy_member_applications_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "legacy_activation_sku_eligibility" (
  "id" UUID NOT NULL,
  "skuId" UUID NOT NULL,
  "oldPosition" "MemberCommerceTier" NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "effectiveFrom" TIMESTAMP(3) NOT NULL,
  "effectiveTo" TIMESTAMP(3),
  "createdById" TEXT NOT NULL,
  "updatedById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "legacy_activation_sku_eligibility_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "legacy_activation_sku_eligibility_skuId_oldPosition_key" ON "legacy_activation_sku_eligibility"("skuId", "oldPosition");
CREATE INDEX "idx_legacy_eligibility_effective" ON "legacy_activation_sku_eligibility"("oldPosition", "enabled", "effectiveFrom", "effectiveTo");
ALTER TABLE "legacy_activation_sku_eligibility" ADD CONSTRAINT "legacy_activation_sku_eligibility_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "legacy_activation_sku_eligibility" ADD CONSTRAINT "legacy_activation_sku_eligibility_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "legacy_activation_sku_eligibility" ADD CONSTRAINT "legacy_activation_sku_eligibility_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

DROP INDEX "carts_memberId_status_updatedAt_idx";
DROP INDEX "carts_anonymousTokenHash_status_expiresAt_idx";
DROP INDEX "carts_single_active_member";
ALTER TABLE "carts" ADD COLUMN "type" "CartType" NOT NULL DEFAULT 'GENERAL';
ALTER TABLE "carts" ADD COLUMN "legacyApplicationId" UUID;
CREATE UNIQUE INDEX "carts_legacyApplicationId_key" ON "carts"("legacyApplicationId");
CREATE UNIQUE INDEX "carts_single_active_member_type" ON "carts"("memberId", "type") WHERE "status"='ACTIVE' AND "memberId" IS NOT NULL;
CREATE INDEX "carts_memberId_type_status_updatedAt_idx" ON "carts"("memberId", "type", "status", "updatedAt");
CREATE INDEX "carts_anonymousTokenHash_type_status_expiresAt_idx" ON "carts"("anonymousTokenHash", "type", "status", "expiresAt");
ALTER TABLE "carts" ADD CONSTRAINT "carts_legacyApplicationId_fkey" FOREIGN KEY ("legacyApplicationId") REFERENCES "legacy_member_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "orders" ADD COLUMN "legacyApplicationId" UUID;
CREATE UNIQUE INDEX "orders_legacyApplicationId_key" ON "orders"("legacyApplicationId");
CREATE INDEX "idx_orders_legacy_activation" ON "orders"("legacyApplicationId", "paymentStatus");
ALTER TABLE "orders" ADD CONSTRAINT "orders_legacyApplicationId_fkey" FOREIGN KEY ("legacyApplicationId") REFERENCES "legacy_member_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
