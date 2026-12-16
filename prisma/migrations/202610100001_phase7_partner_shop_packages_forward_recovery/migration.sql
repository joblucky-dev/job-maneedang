-- Forward-only recovery for 202610020001_phase7_partner_shop_packages.
-- The historical migration remains unchanged. This migration is deliberately
-- idempotent so it can complete either a zero-step failed attempt or normalize
-- the historical FK if the original migration was applied with a legacy
-- compatibility table named "members".

DO $$
BEGIN
  IF to_regclass('public.member_profiles') IS NULL
     OR to_regclass('public.partner_shop_applications') IS NULL
     OR to_regclass('public.payments') IS NULL THEN
    RAISE EXCEPTION 'PHASE7_FORWARD_RECOVERY_BASE_SCHEMA_MISSING';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PaymentMethod') THEN
    RAISE EXCEPTION 'PHASE7_FORWARD_RECOVERY_PAYMENT_TYPE_MISSING';
  END IF;
END $$;

DO $$ BEGIN
  CREATE TYPE "PartnerShopPackageBillingPeriod" AS ENUM ('MONTHLY', 'YEARLY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "PartnerShopPackageOrderStatus" AS ENUM ('PENDING_PAYMENT', 'PAID', 'PAYMENT_FAILED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "MosInstallationStatus" AS ENUM ('PAID', 'WAITING_FOR_IT', 'CONTACTED', 'INSTALLATION_SCHEDULED', 'INSTALLING', 'TRAINING', 'ACTIVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "partner_shop_packages" (
  "id" UUID NOT NULL,
  "code" TEXT NOT NULL,
  "nameTh" TEXT NOT NULL,
  "nameEn" TEXT NOT NULL,
  "descriptionTh" TEXT,
  "descriptionEn" TEXT,
  "price" DECIMAL(18,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'THB',
  "billingPeriod" "PartnerShopPackageBillingPeriod" NOT NULL,
  "benefits" JSONB NOT NULL DEFAULT '[]',
  "features" JSONB NOT NULL DEFAULT '[]',
  "terms" JSONB NOT NULL DEFAULT '[]',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_shop_packages_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "partner_shop_packages_code_key" ON "partner_shop_packages"("code");
CREATE INDEX IF NOT EXISTS "idx_partner_shop_packages_public" ON "partner_shop_packages"("isActive", "sortOrder");

ALTER TABLE "partner_shop_applications" ADD COLUMN IF NOT EXISTS "packageId" UUID;
CREATE INDEX IF NOT EXISTS "idx_shop_applications_package" ON "partner_shop_applications"("packageId", "status");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'partner_shop_applications_packageId_fkey') THEN
    ALTER TABLE "partner_shop_applications" ADD CONSTRAINT "partner_shop_applications_packageId_fkey"
      FOREIGN KEY ("packageId") REFERENCES "partner_shop_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "partner_shop_package_orders" (
  "id" UUID NOT NULL,
  "orderNumber" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "memberId" TEXT NOT NULL,
  "applicationId" UUID NOT NULL,
  "packageId" UUID NOT NULL,
  "status" "PartnerShopPackageOrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
  "paymentMethod" "PaymentMethod" NOT NULL,
  "amount" DECIMAL(18,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'THB',
  "billingPeriod" "PartnerShopPackageBillingPeriod" NOT NULL,
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_shop_package_orders_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "partner_shop_package_orders_orderNumber_key" ON "partner_shop_package_orders"("orderNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "partner_shop_package_orders_idempotencyKey_key" ON "partner_shop_package_orders"("idempotencyKey");
CREATE INDEX IF NOT EXISTS "idx_partner_package_orders_member" ON "partner_shop_package_orders"("memberId", "createdAt");
CREATE INDEX IF NOT EXISTS "idx_partner_package_orders_status" ON "partner_shop_package_orders"("status", "createdAt");

DO $$
DECLARE current_target text;
BEGIN
  SELECT c.confrelid::regclass::text INTO current_target
  FROM pg_constraint c
  WHERE c.conname = 'partner_shop_package_orders_memberId_fkey'
    AND c.conrelid = 'partner_shop_package_orders'::regclass;

  IF current_target IS DISTINCT FROM 'member_profiles' THEN
    IF EXISTS (
      SELECT 1 FROM "partner_shop_package_orders" o
      LEFT JOIN "member_profiles" m ON m."id" = o."memberId"
      WHERE m."id" IS NULL
    ) THEN
      RAISE EXCEPTION 'PHASE7_FORWARD_RECOVERY_MEMBER_FK_DATA_MISMATCH';
    END IF;
    IF current_target IS NOT NULL THEN
      ALTER TABLE "partner_shop_package_orders" DROP CONSTRAINT "partner_shop_package_orders_memberId_fkey";
    END IF;
    ALTER TABLE "partner_shop_package_orders" ADD CONSTRAINT "partner_shop_package_orders_memberId_fkey"
      FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'partner_shop_package_orders_applicationId_fkey') THEN
    ALTER TABLE "partner_shop_package_orders" ADD CONSTRAINT "partner_shop_package_orders_applicationId_fkey"
      FOREIGN KEY ("applicationId") REFERENCES "partner_shop_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'partner_shop_package_orders_packageId_fkey') THEN
    ALTER TABLE "partner_shop_package_orders" ADD CONSTRAINT "partner_shop_package_orders_packageId_fkey"
      FOREIGN KEY ("packageId") REFERENCES "partner_shop_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "partnerShopPackageOrderId" UUID;
CREATE INDEX IF NOT EXISTS "idx_payments_partner_package_order" ON "payments"("partnerShopPackageOrderId", "status", "createdAt");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payments_partnerShopPackageOrderId_fkey') THEN
    ALTER TABLE "payments" ADD CONSTRAINT "payments_partnerShopPackageOrderId_fkey"
      FOREIGN KEY ("partnerShopPackageOrderId") REFERENCES "partner_shop_package_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "mos_installation_requests" (
  "id" UUID NOT NULL,
  "orderId" UUID NOT NULL,
  "memberId" TEXT NOT NULL,
  "applicationId" UUID NOT NULL,
  "packageId" UUID NOT NULL,
  "paymentReference" TEXT,
  "contactName" TEXT NOT NULL,
  "contactPhone" TEXT,
  "contactEmail" TEXT,
  "status" "MosInstallationStatus" NOT NULL DEFAULT 'WAITING_FOR_IT',
  "scheduledAt" TIMESTAMP(3),
  "note" TEXT,
  "updatedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "mos_installation_requests_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "mos_installation_requests_orderId_key" ON "mos_installation_requests"("orderId");
CREATE INDEX IF NOT EXISTS "idx_mos_installation_status" ON "mos_installation_requests"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "idx_mos_installation_member" ON "mos_installation_requests"("memberId", "createdAt");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mos_installation_requests_orderId_fkey') THEN
    ALTER TABLE "mos_installation_requests" ADD CONSTRAINT "mos_installation_requests_orderId_fkey"
      FOREIGN KEY ("orderId") REFERENCES "partner_shop_package_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

INSERT INTO "partner_shop_packages" ("id", "code", "nameTh", "nameEn", "descriptionTh", "descriptionEn", "price", "currency", "billingPeriod", "benefits", "features", "terms", "sortOrder", "isActive", "updatedAt") VALUES
('10000000-0000-4000-8000-000000000001', 'STANDARD', 'แพ็กเกจร้านค้า สแตนดาด', 'Standard', NULL, NULL, 990.00, 'THB', 'MONTHLY', '[]', '[]', '[]', 10, true, CURRENT_TIMESTAMP),
('10000000-0000-4000-8000-000000000002', 'PREMIUM', 'แพ็กเกจร้านค้า พรีเมียม', 'Premium', NULL, NULL, 9990.00, 'THB', 'YEARLY', '[]', '[]', '[]', 20, true, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;
