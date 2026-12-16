-- Marketplace Revision 1.1 boundary B: additive referral/retail-share foundation.
-- Boundary A has committed MB before this migration sets it as a default.
-- Existing MC/MD/ST/SST member rows are intentionally left unchanged.
ALTER TYPE "ActiveDayEventType" ADD VALUE IF NOT EXISTS 'RETAIL_SHARE_SALE';

ALTER TABLE "member_profiles" ALTER COLUMN "commerceTier" SET DEFAULT 'MB';

CREATE TYPE "ReferralTokenStatus" AS ENUM ('ACTIVE', 'REVOKED', 'EXPIRED');
CREATE TYPE "RetailShareEventStatus" AS ENUM ('PENDING', 'ELIGIBLE', 'REVERSED', 'CANCELLED');
CREATE TYPE "SoldCountTimeframe" AS ENUM ('LIFETIME', 'DAYS_30', 'DAYS_7');
CREATE TYPE "MarketingBadge" AS ENUM ('BEST_SELLER', 'TRENDING', 'MDG_PICK', 'RECOMMENDED');
CREATE TYPE "FeedBoost" AS ENUM ('FEATURED', 'HIGH', 'NORMAL');

CREATE TABLE "member_referral_tokens" (
  "id" UUID NOT NULL, "memberId" TEXT NOT NULL, "productId" UUID,
  "tokenHash" TEXT NOT NULL, "status" "ReferralTokenStatus" NOT NULL DEFAULT 'ACTIVE',
  "expiresAt" TIMESTAMP(3), "revokedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "member_referral_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "member_referral_tokens_tokenHash_key" UNIQUE ("tokenHash"),
  CONSTRAINT "member_referral_tokens_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "member_referral_tokens_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_ref_token_member" ON "member_referral_tokens"("memberId", "status", "createdAt");
CREATE INDEX "idx_ref_token_product" ON "member_referral_tokens"("productId", "status");

ALTER TABLE "carts"
  ADD COLUMN "referralMemberId" TEXT,
  ADD COLUMN "referralTokenId" UUID,
  ADD COLUMN "attributionLockedAt" TIMESTAMP(3),
  ADD CONSTRAINT "carts_referralMemberId_fkey" FOREIGN KEY ("referralMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "carts_referralTokenId_fkey" FOREIGN KEY ("referralTokenId") REFERENCES "member_referral_tokens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "idx_cart_ref_member" ON "carts"("referralMemberId", "createdAt");

CREATE TABLE "retail_share_benefit_events" (
  "id" UUID NOT NULL, "beneficiaryMemberId" TEXT NOT NULL, "buyerIdentityHash" TEXT NOT NULL,
  "orderReference" TEXT NOT NULL, "orderItemReference" TEXT,
  "sourceType" TEXT NOT NULL DEFAULT 'RETAIL_SHARE_SALE',
  "status" "RetailShareEventStatus" NOT NULL DEFAULT 'PENDING',
  "retailPrice" DECIMAL(18,2) NOT NULL, "memberPriceBasis" DECIMAL(18,2) NOT NULL,
  "retailProfitAmount" DECIMAL(18,2), "qualifiedPv" DECIMAL(18,2) NOT NULL DEFAULT 0,
  "pricingPolicyVersion" TEXT NOT NULL, "pvPolicyVersion" TEXT,
  "personalPvEligible" BOOLEAN NOT NULL DEFAULT true,
  "qualificationPvEligible" BOOLEAN NOT NULL DEFAULT true,
  "activeDaysEligible" BOOLEAN NOT NULL DEFAULT true,
  "retailUnilevelEligible" BOOLEAN NOT NULL DEFAULT true,
  "retailUnilevelMaxDepth" INTEGER NOT NULL DEFAULT 5,
  "binaryEligible" BOOLEAN NOT NULL DEFAULT false,
  "referralBonusEligible" BOOLEAN NOT NULL DEFAULT false,
  "idempotencyKey" TEXT NOT NULL, "originalEventId" UUID, "processedById" TEXT,
  "effectiveAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "retail_share_benefit_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "retail_share_benefit_events_idempotencyKey_key" UNIQUE ("idempotencyKey"),
  CONSTRAINT "retail_benefit_values_ck" CHECK (("status" = 'REVERSED' AND "retailPrice" <= 0 AND "memberPriceBasis" <= 0 AND "qualifiedPv" <= 0) OR ("status" <> 'REVERSED' AND "retailPrice" >= 0 AND "memberPriceBasis" >= 0 AND "qualifiedPv" >= 0)),
  CONSTRAINT "retail_benefit_source_ck" CHECK ("sourceType" = 'RETAIL_SHARE_SALE'),
  CONSTRAINT "retail_benefit_exclusions_ck" CHECK ("binaryEligible" = false AND "referralBonusEligible" = false),
  CONSTRAINT "retail_benefit_depth_ck" CHECK ("retailUnilevelMaxDepth" = 5),
  CONSTRAINT "retail_benefit_member_fkey" FOREIGN KEY ("beneficiaryMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "retail_benefit_original_fkey" FOREIGN KEY ("originalEventId") REFERENCES "retail_share_benefit_events"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "retail_benefit_processor_fkey" FOREIGN KEY ("processedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "idx_retail_benefit_member" ON "retail_share_benefit_events"("beneficiaryMemberId", "effectiveAt");
CREATE INDEX "idx_retail_benefit_order" ON "retail_share_benefit_events"("orderReference", "orderItemReference");
CREATE INDEX "idx_retail_benefit_reversal" ON "retail_share_benefit_events"("originalEventId");
CREATE UNIQUE INDEX "uq_retail_benefit_one_reversal" ON "retail_share_benefit_events"("originalEventId") WHERE "originalEventId" IS NOT NULL;

CREATE TABLE "retail_unilevel_policy_versions" (
  "id" UUID NOT NULL, "versionCode" TEXT NOT NULL,
  "status" "PolicyStatus" NOT NULL DEFAULT 'DRAFT', "maxDepth" INTEGER NOT NULL DEFAULT 5,
  "recipientEligibility" JSONB, "ratesConfigured" BOOLEAN NOT NULL DEFAULT false,
  "effectiveFrom" TIMESTAMP(3) NOT NULL, "effectiveTo" TIMESTAMP(3), "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "retail_unilevel_policy_versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "retail_unilevel_policy_versions_versionCode_key" UNIQUE ("versionCode"),
  CONSTRAINT "retail_uni_depth_ck" CHECK ("maxDepth" = 5)
);
CREATE INDEX "idx_retail_uni_effective" ON "retail_unilevel_policy_versions"("status", "isActive", "effectiveFrom", "effectiveTo");

CREATE TABLE "marketplace_display_configs" (
  "id" UUID NOT NULL, "productId" UUID NOT NULL,
  "soldCountVisible" BOOLEAN NOT NULL DEFAULT false,
  "soldTimeframe" "SoldCountTimeframe" NOT NULL DEFAULT 'LIFETIME',
  "marketingBadge" "MarketingBadge", "feedBoost" "FeedBoost" NOT NULL DEFAULT 'NORMAL',
  "updatedById" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "marketplace_display_configs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "marketplace_display_configs_productId_key" UNIQUE ("productId"),
  CONSTRAINT "market_display_product_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "market_display_actor_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "idx_market_display_boost" ON "marketplace_display_configs"("feedBoost", "updatedAt");
