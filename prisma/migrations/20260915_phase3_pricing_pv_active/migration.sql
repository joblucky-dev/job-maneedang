CREATE TYPE "MemberCommerceTier" AS ENUM ('MC','MD','ST','SST');
CREATE TYPE "PolicyStatus" AS ENUM ('DRAFT','ACTIVE','INACTIVE','ARCHIVED');
CREATE TYPE "DiscountType" AS ENUM ('PERCENTAGE','FIXED_AMOUNT');
CREATE TYPE "PvRoundingMode" AS ENUM ('FLOOR');
CREATE TYPE "ActiveDayEventType" AS ENUM ('INITIAL_MC','INITIAL_MD','PRODUCT_PURCHASE','PARTNER_REWARD','ADMIN_ADJUSTMENT','REVERSAL');
CREATE TYPE "QualificationEventStatus" AS ENUM ('ACCUMULATING','PENDING_PROMOTION','PROMOTED');

ALTER TABLE "member_profiles"
  ADD COLUMN "commerceTier" "MemberCommerceTier" NOT NULL DEFAULT 'MC',
  ADD COLUMN "tierAssignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "tierAssignedById" TEXT;

CREATE TABLE "pricing_policy_versions" (
  "id" UUID NOT NULL, "versionCode" TEXT NOT NULL, "name" TEXT NOT NULL,
  "status" "PolicyStatus" NOT NULL DEFAULT 'DRAFT', "maximumDiscountPercent" DECIMAL(5,2) NOT NULL DEFAULT 100,
  "effectiveFrom" TIMESTAMP(3) NOT NULL, "effectiveTo" TIMESTAMP(3), "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdById" TEXT NOT NULL, "approvedById" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "pricing_policy_versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "pricing_policy_discount_range" CHECK ("maximumDiscountPercent">=0 AND "maximumDiscountPercent"<=100),
  CONSTRAINT "pricing_policy_dates" CHECK ("effectiveTo" IS NULL OR "effectiveTo">"effectiveFrom")
);
CREATE TABLE "rank_price_rules" (
  "id" UUID NOT NULL, "policyVersionId" UUID NOT NULL, "tier" "MemberCommerceTier" NOT NULL,
  "discountType" "DiscountType" NOT NULL DEFAULT 'PERCENTAGE', "discountValue" DECIMAL(12,2) NOT NULL,
  "priority" INTEGER NOT NULL DEFAULT 0, "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "rank_price_rules_pkey" PRIMARY KEY ("id"), CONSTRAINT "rank_discount_nonnegative" CHECK ("discountValue">=0)
);
CREATE TABLE "sku_pricing_rules" (
  "id" UUID NOT NULL, "skuId" UUID NOT NULL, "policyVersionId" UUID NOT NULL,
  "minimumSellPrice" DECIMAL(18,2) NOT NULL, "maximumDiscountPercent" DECIMAL(5,2),
  "rankDiscountEnabled" BOOLEAN NOT NULL DEFAULT true, "activeDaysEnabled" BOOLEAN NOT NULL DEFAULT true,
  "approvedById" TEXT, "approvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "sku_pricing_rules_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "sku_price_floor_nonnegative" CHECK ("minimumSellPrice">=0),
  CONSTRAINT "sku_max_discount_range" CHECK ("maximumDiscountPercent" IS NULL OR ("maximumDiscountPercent">=0 AND "maximumDiscountPercent"<=100))
);
CREATE TABLE "pv_policy_versions" (
  "id" UUID NOT NULL, "versionCode" TEXT NOT NULL, "name" TEXT NOT NULL, "status" "PolicyStatus" NOT NULL DEFAULT 'DRAFT',
  "globalMinBahtPerPv" DECIMAL(12,2) NOT NULL DEFAULT 5, "roundingMode" "PvRoundingMode" NOT NULL DEFAULT 'FLOOR',
  "effectiveFrom" TIMESTAMP(3) NOT NULL, "effectiveTo" TIMESTAMP(3), "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdById" TEXT NOT NULL, "approvedById" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "pv_policy_versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "pv_global_minimum" CHECK ("globalMinBahtPerPv">=5), CONSTRAINT "pv_policy_dates" CHECK ("effectiveTo" IS NULL OR "effectiveTo">"effectiveFrom")
);
CREATE TABLE "sku_pv_rules" (
  "id" UUID NOT NULL, "skuId" UUID NOT NULL, "policyVersionId" UUID NOT NULL,
  "approvedBahtPerPv" DECIMAL(12,2) NOT NULL, "pvEnabled" BOOLEAN NOT NULL DEFAULT true,
  "marketplaceOnly" BOOLEAN NOT NULL DEFAULT false, "binaryEligible" BOOLEAN NOT NULL DEFAULT false,
  "directBonusEligible" BOOLEAN NOT NULL DEFAULT false, "rankPvEligible" BOOLEAN NOT NULL DEFAULT false,
  "approvedById" TEXT, "approvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "sku_pv_rules_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "sku_pv_rate_minimum" CHECK ("approvedBahtPerPv">=5)
);
CREATE TABLE "sku_pricing_change_requests" (
  "id" UUID NOT NULL, "skuId" UUID NOT NULL, "requestedById" TEXT NOT NULL,
  "requestedMinimumSellPrice" DECIMAL(18,2), "requestedBahtPerPv" DECIMAL(12,2), "note" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "sku_pricing_change_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "pricing_request_values" CHECK (("requestedMinimumSellPrice" IS NULL OR "requestedMinimumSellPrice">=0) AND ("requestedBahtPerPv" IS NULL OR "requestedBahtPerPv">=5))
);
CREATE TABLE "active_day_policy_versions" (
  "id" UUID NOT NULL, "versionCode" TEXT NOT NULL, "name" TEXT NOT NULL, "status" "PolicyStatus" NOT NULL DEFAULT 'DRAFT',
  "pvStep" INTEGER NOT NULL, "daysPerStep" INTEGER NOT NULL, "minimumPv" INTEGER NOT NULL, "maximumDaysPerEvent" INTEGER,
  "initialMcDays" INTEGER NOT NULL DEFAULT 30, "initialMdDays" INTEGER NOT NULL DEFAULT 60, "partnerRewardDays" INTEGER NOT NULL DEFAULT 10, "mdQualificationPv" DECIMAL(18,2) NOT NULL DEFAULT 1000,
  "effectiveFrom" TIMESTAMP(3) NOT NULL, "effectiveTo" TIMESTAMP(3), "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdById" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "active_day_policy_versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "active_policy_positive" CHECK ("pvStep">0 AND "daysPerStep">0 AND "minimumPv">=0 AND "initialMcDays">=0 AND "initialMdDays">=0 AND "partnerRewardDays">=0 AND "mdQualificationPv">0 AND ("maximumDaysPerEvent" IS NULL OR "maximumDaysPerEvent">=0)),
  CONSTRAINT "active_policy_dates" CHECK ("effectiveTo" IS NULL OR "effectiveTo">"effectiveFrom")
);
CREATE TABLE "member_active_status" (
  "memberId" TEXT NOT NULL, "activeUntil" TIMESTAMP(3), "lastExtendedAt" TIMESTAMP(3), "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "member_active_status_pkey" PRIMARY KEY ("memberId")
);
CREATE TABLE "active_day_ledger" (
  "id" UUID NOT NULL, "memberId" TEXT NOT NULL, "eventType" "ActiveDayEventType" NOT NULL, "daysDelta" INTEGER NOT NULL,
  "pvBasis" DECIMAL(18,2), "sourceType" TEXT NOT NULL, "sourceId" TEXT, "idempotencyKey" TEXT NOT NULL,
  "policyVersionId" UUID NOT NULL, "activeBefore" TIMESTAMP(3), "activeAfter" TIMESTAMP(3) NOT NULL,
  "actorUserId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "active_day_ledger_pkey" PRIMARY KEY ("id"), CONSTRAINT "active_day_delta_nonzero" CHECK ("daysDelta"<>0)
);
CREATE TABLE "member_qualification_balances" (
  "memberId" TEXT NOT NULL, "accumulatedPv" DECIMAL(18,2) NOT NULL DEFAULT 0,
  "status" "QualificationEventStatus" NOT NULL DEFAULT 'ACCUMULATING', "pendingTier" "MemberCommerceTier", "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "member_qualification_balances_pkey" PRIMARY KEY ("memberId"), CONSTRAINT "qualification_pv_nonnegative" CHECK ("accumulatedPv">=0)
);
CREATE TABLE "qualification_pv_events" (
  "id" UUID NOT NULL, "memberId" TEXT NOT NULL, "pvDelta" DECIMAL(18,2) NOT NULL, "sourceType" TEXT NOT NULL,
  "sourceId" TEXT, "idempotencyKey" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "qualification_pv_events_pkey" PRIMARY KEY ("id"), CONSTRAINT "qualification_event_positive" CHECK ("pvDelta">0)
);

CREATE UNIQUE INDEX "pricing_policy_versions_versionCode_key" ON "pricing_policy_versions"("versionCode");
CREATE UNIQUE INDEX "pricing_policy_single_active" ON "pricing_policy_versions"("isActive") WHERE "isActive"=true;
CREATE INDEX "pricing_policy_versions_status_isActive_effectiveFrom_effectiveTo_idx" ON "pricing_policy_versions"("status","isActive","effectiveFrom","effectiveTo");
CREATE UNIQUE INDEX "rank_price_rules_policyVersionId_tier_key" ON "rank_price_rules"("policyVersionId","tier");
CREATE INDEX "rank_price_rules_policyVersionId_isActive_priority_idx" ON "rank_price_rules"("policyVersionId","isActive","priority");
CREATE UNIQUE INDEX "sku_pricing_rules_skuId_policyVersionId_key" ON "sku_pricing_rules"("skuId","policyVersionId");
CREATE INDEX "sku_pricing_rules_policyVersionId_skuId_idx" ON "sku_pricing_rules"("policyVersionId","skuId");
CREATE UNIQUE INDEX "pv_policy_versions_versionCode_key" ON "pv_policy_versions"("versionCode");
CREATE UNIQUE INDEX "pv_policy_single_active" ON "pv_policy_versions"("isActive") WHERE "isActive"=true;
CREATE INDEX "pv_policy_versions_status_isActive_effectiveFrom_effectiveTo_idx" ON "pv_policy_versions"("status","isActive","effectiveFrom","effectiveTo");
CREATE UNIQUE INDEX "sku_pv_rules_skuId_policyVersionId_key" ON "sku_pv_rules"("skuId","policyVersionId");
CREATE INDEX "sku_pv_rules_policyVersionId_skuId_idx" ON "sku_pv_rules"("policyVersionId","skuId");
CREATE INDEX "sku_pricing_change_requests_skuId_status_createdAt_idx" ON "sku_pricing_change_requests"("skuId","status","createdAt");
CREATE INDEX "sku_pricing_change_requests_requestedById_createdAt_idx" ON "sku_pricing_change_requests"("requestedById","createdAt");
CREATE UNIQUE INDEX "active_day_policy_versions_versionCode_key" ON "active_day_policy_versions"("versionCode");
CREATE UNIQUE INDEX "active_day_policy_single_active" ON "active_day_policy_versions"("isActive") WHERE "isActive"=true;
CREATE INDEX "active_day_policy_versions_status_isActive_effectiveFrom_effectiveTo_idx" ON "active_day_policy_versions"("status","isActive","effectiveFrom","effectiveTo");
CREATE UNIQUE INDEX "active_day_ledger_idempotencyKey_key" ON "active_day_ledger"("idempotencyKey");
CREATE INDEX "active_day_ledger_memberId_createdAt_idx" ON "active_day_ledger"("memberId","createdAt");
CREATE INDEX "active_day_ledger_sourceType_sourceId_idx" ON "active_day_ledger"("sourceType","sourceId");
CREATE INDEX "member_qualification_balances_status_pendingTier_idx" ON "member_qualification_balances"("status","pendingTier");
CREATE UNIQUE INDEX "qualification_pv_events_idempotencyKey_key" ON "qualification_pv_events"("idempotencyKey");
CREATE INDEX "qualification_pv_events_memberId_createdAt_idx" ON "qualification_pv_events"("memberId","createdAt");

ALTER TABLE "member_profiles" ADD CONSTRAINT "member_profiles_tierAssignedById_fkey" FOREIGN KEY ("tierAssignedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "pricing_policy_versions" ADD CONSTRAINT "pricing_policy_versions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "pricing_policy_versions" ADD CONSTRAINT "pricing_policy_versions_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rank_price_rules" ADD CONSTRAINT "rank_price_rules_policyVersionId_fkey" FOREIGN KEY ("policyVersionId") REFERENCES "pricing_policy_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pricing_rules" ADD CONSTRAINT "sku_pricing_rules_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pricing_rules" ADD CONSTRAINT "sku_pricing_rules_policyVersionId_fkey" FOREIGN KEY ("policyVersionId") REFERENCES "pricing_policy_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pricing_rules" ADD CONSTRAINT "sku_pricing_rules_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "pv_policy_versions" ADD CONSTRAINT "pv_policy_versions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "pv_policy_versions" ADD CONSTRAINT "pv_policy_versions_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pv_rules" ADD CONSTRAINT "sku_pv_rules_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pv_rules" ADD CONSTRAINT "sku_pv_rules_policyVersionId_fkey" FOREIGN KEY ("policyVersionId") REFERENCES "pv_policy_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pv_rules" ADD CONSTRAINT "sku_pv_rules_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pricing_change_requests" ADD CONSTRAINT "sku_pricing_change_requests_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sku_pricing_change_requests" ADD CONSTRAINT "sku_pricing_change_requests_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "active_day_policy_versions" ADD CONSTRAINT "active_day_policy_versions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "member_active_status" ADD CONSTRAINT "member_active_status_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "active_day_ledger" ADD CONSTRAINT "active_day_ledger_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "active_day_ledger" ADD CONSTRAINT "active_day_ledger_policyVersionId_fkey" FOREIGN KEY ("policyVersionId") REFERENCES "active_day_policy_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "active_day_ledger" ADD CONSTRAINT "active_day_ledger_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "member_qualification_balances" ADD CONSTRAINT "member_qualification_balances_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_pv_events" ADD CONSTRAINT "qualification_pv_events_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
