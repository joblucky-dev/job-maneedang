-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('DRAFT', 'PENDING_PAYMENT', 'PAID', 'SETTLED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('QR_PAYMENT_GATEWAY', 'BANK_TRANSFER', 'COD', 'PURCHASE_WALLET');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'VERIFYING', 'PAID', 'SETTLED', 'FAILED', 'CANCELLED', 'REFUNDED', 'PENDING_COLLECTION', 'COLLECTED');

-- CreateEnum
CREATE TYPE "FulfillmentStatus" AS ENUM ('UNFULFILLED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'DELIVERY_FAILED', 'RETURNED', 'COD_REFUSED');

-- CreateEnum
CREATE TYPE "WalletType" AS ENUM ('PURCHASE', 'COMMISSION');

-- CreateEnum
CREATE TYPE "WalletLedgerType" AS ENUM ('DEPOSIT_CREDIT', 'PURCHASE_DEBIT', 'REFUND_CREDIT', 'COMMISSION_PENDING', 'COMMISSION_AVAILABLE', 'COMMISSION_HOLD', 'WITHDRAWAL_RESERVED', 'WITHDRAWAL_PAID', 'ADMIN_ADJUSTMENT', 'REVERSAL');

-- CreateEnum
CREATE TYPE "WalletEntryStatus" AS ENUM ('PENDING', 'AVAILABLE', 'ON_HOLD', 'RESERVED', 'PAID', 'REVERSED');

-- CreateEnum
CREATE TYPE "UpgradePackageStatus" AS ENUM ('DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "RankChangeSource" AS ENUM ('ADMIN_ASSIGNMENT', 'QUALIFICATION', 'UPGRADE_PACKAGE_PURCHASE', 'REVERSAL');

-- AlterTable
ALTER TABLE "product_skus" ADD COLUMN     "codEnabled" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "cartId" UUID,
    "buyerUserId" TEXT,
    "buyerMemberId" TEXT,
    "buyerName" TEXT NOT NULL,
    "buyerEmail" TEXT NOT NULL,
    "buyerPhone" TEXT,
    "deliveryRecipient" JSONB NOT NULL,
    "referralMemberId" TEXT,
    "referralTokenId" UUID,
    "attributionLockedAt" TIMESTAMP(3),
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "paymentMethod" "PaymentMethod" NOT NULL,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "fulfillmentStatus" "FulfillmentStatus" NOT NULL DEFAULT 'UNFULFILLED',
    "currency" TEXT NOT NULL DEFAULT 'THB',
    "subtotal" DECIMAL(18,2) NOT NULL,
    "shippingAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(18,2) NOT NULL,
    "pricingPolicyVersion" TEXT NOT NULL,
    "pvPolicyVersion" TEXT,
    "upgradePackageId" UUID,
    "upgradeTargetTier" "MemberCommerceTier",
    "settledAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "skuId" UUID NOT NULL,
    "partnerId" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "skuCode" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "retailUnitPrice" DECIMAL(18,2) NOT NULL,
    "memberPriceBasis" DECIMAL(18,2) NOT NULL,
    "protectedUnitPrice" DECIMAL(18,2) NOT NULL,
    "lineSubtotal" DECIMAL(18,2) NOT NULL,
    "calculatedPv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "activeDaysPotential" INTEGER NOT NULL DEFAULT 0,
    "pricingPolicyVersion" TEXT NOT NULL,
    "pvPolicyVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "orderId" UUID,
    "method" "PaymentMethod" NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'THB',
    "provider" TEXT,
    "providerReference" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "verifiedById" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "settledAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_events" (
    "id" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "fromStatus" "PaymentStatus",
    "toStatus" "PaymentStatus" NOT NULL,
    "eventType" TEXT NOT NULL,
    "providerEventReference" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_transfer_submissions" (
    "id" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "transferReference" TEXT NOT NULL,
    "transferAmount" DECIMAL(18,2) NOT NULL,
    "transferredAt" TIMESTAMP(3) NOT NULL,
    "slipStorageKey" TEXT,
    "slipMimeType" TEXT,
    "slipSizeBytes" INTEGER,
    "status" "PaymentStatus" NOT NULL DEFAULT 'VERIFYING',
    "verifiedById" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_transfer_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_wallets" (
    "id" UUID NOT NULL,
    "memberId" TEXT NOT NULL,
    "type" "WalletType" NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'THB',
    "currentBalance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "member_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallet_ledger" (
    "id" UUID NOT NULL,
    "walletId" UUID NOT NULL,
    "paymentId" UUID,
    "entryType" "WalletLedgerType" NOT NULL,
    "status" "WalletEntryStatus" NOT NULL DEFAULT 'AVAILABLE',
    "amount" DECIMAL(18,2) NOT NULL,
    "balanceAfter" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'THB',
    "sourceType" TEXT NOT NULL,
    "sourceReference" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "originalEntryId" UUID,
    "actorUserId" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wallet_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "upgrade_packages" (
    "id" UUID NOT NULL,
    "versionCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "targetTier" "MemberCommerceTier" NOT NULL,
    "skuId" UUID,
    "price" DECIMAL(18,2) NOT NULL,
    "pv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "activeDays" INTEGER NOT NULL DEFAULT 0,
    "status" "UpgradePackageStatus" NOT NULL DEFAULT 'DRAFT',
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "policyVersion" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "upgrade_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_rank_history" (
    "id" UUID NOT NULL,
    "memberId" TEXT NOT NULL,
    "previousTier" "MemberCommerceTier" NOT NULL,
    "newTier" "MemberCommerceTier" NOT NULL,
    "source" "RankChangeSource" NOT NULL,
    "orderId" UUID,
    "upgradePackageId" UUID,
    "policyVersion" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "effectiveAt" TIMESTAMP(3) NOT NULL,
    "actorUserId" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "member_rank_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settlement_events" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "processedById" TEXT,
    "processedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settlement_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "orders_orderNumber_key" ON "orders"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "orders_idempotencyKey_key" ON "orders"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "orders_cartId_key" ON "orders"("cartId");

-- CreateIndex
CREATE INDEX "idx_orders_member" ON "orders"("buyerMemberId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_orders_referral" ON "orders"("referralMemberId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_orders_state" ON "orders"("status", "paymentStatus", "createdAt");

-- CreateIndex
CREATE INDEX "idx_orders_upgrade" ON "orders"("upgradePackageId", "paymentStatus");

-- CreateIndex
CREATE INDEX "idx_order_items_order_partner" ON "order_items"("orderId", "partnerId");

-- CreateIndex
CREATE INDEX "idx_order_items_partner" ON "order_items"("partnerId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_order_items_sku" ON "order_items"("skuId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payments_providerReference_key" ON "payments"("providerReference");

-- CreateIndex
CREATE UNIQUE INDEX "payments_idempotencyKey_key" ON "payments"("idempotencyKey");

-- CreateIndex
CREATE INDEX "idx_payments_order" ON "payments"("orderId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "idx_payments_method_state" ON "payments"("method", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "payment_events_idempotencyKey_key" ON "payment_events"("idempotencyKey");

-- CreateIndex
CREATE INDEX "idx_payment_events_payment" ON "payment_events"("paymentId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_payment_events_provider" ON "payment_events"("providerEventReference");

-- CreateIndex
CREATE UNIQUE INDEX "bank_transfer_submissions_paymentId_key" ON "bank_transfer_submissions"("paymentId");

-- CreateIndex
CREATE UNIQUE INDEX "bank_transfer_submissions_transferReference_key" ON "bank_transfer_submissions"("transferReference");

-- CreateIndex
CREATE INDEX "idx_bank_transfers_state" ON "bank_transfer_submissions"("status", "createdAt");

-- CreateIndex
CREATE INDEX "idx_wallets_type" ON "member_wallets"("type", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "member_wallets_memberId_type_key" ON "member_wallets"("memberId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_ledger_idempotencyKey_key" ON "wallet_ledger"("idempotencyKey");

-- CreateIndex
CREATE INDEX "idx_wallet_ledger_wallet" ON "wallet_ledger"("walletId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_wallet_ledger_source" ON "wallet_ledger"("sourceType", "sourceReference");

-- CreateIndex
CREATE INDEX "idx_wallet_ledger_reversal" ON "wallet_ledger"("originalEntryId");

-- CreateIndex
CREATE UNIQUE INDEX "upgrade_packages_versionCode_key" ON "upgrade_packages"("versionCode");

-- CreateIndex
CREATE INDEX "idx_upgrade_packages_effective" ON "upgrade_packages"("targetTier", "status", "enabled", "effectiveFrom", "effectiveTo");

-- CreateIndex
CREATE INDEX "idx_upgrade_packages_sku" ON "upgrade_packages"("skuId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "member_rank_history_idempotencyKey_key" ON "member_rank_history"("idempotencyKey");

-- CreateIndex
CREATE INDEX "idx_rank_history_member" ON "member_rank_history"("memberId", "effectiveAt");

-- CreateIndex
CREATE INDEX "idx_rank_history_order" ON "member_rank_history"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "settlement_events_idempotencyKey_key" ON "settlement_events"("idempotencyKey");

-- CreateIndex
CREATE INDEX "idx_settlements_order" ON "settlement_events"("orderId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "idx_settlements_payment" ON "settlement_events"("paymentId", "createdAt");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "carts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyerUserId_fkey" FOREIGN KEY ("buyerUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyerMemberId_fkey" FOREIGN KEY ("buyerMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_referralMemberId_fkey" FOREIGN KEY ("referralMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_referralTokenId_fkey" FOREIGN KEY ("referralTokenId") REFERENCES "member_referral_tokens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_upgradePackageId_fkey" FOREIGN KEY ("upgradePackageId") REFERENCES "upgrade_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_transfer_submissions" ADD CONSTRAINT "bank_transfer_submissions_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_transfer_submissions" ADD CONSTRAINT "bank_transfer_submissions_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_wallets" ADD CONSTRAINT "member_wallets_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_ledger" ADD CONSTRAINT "wallet_ledger_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "member_wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_ledger" ADD CONSTRAINT "wallet_ledger_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_ledger" ADD CONSTRAINT "wallet_ledger_originalEntryId_fkey" FOREIGN KEY ("originalEntryId") REFERENCES "wallet_ledger"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_ledger" ADD CONSTRAINT "wallet_ledger_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "upgrade_packages" ADD CONSTRAINT "upgrade_packages_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "upgrade_packages" ADD CONSTRAINT "upgrade_packages_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_rank_history" ADD CONSTRAINT "member_rank_history_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_rank_history" ADD CONSTRAINT "member_rank_history_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_rank_history" ADD CONSTRAINT "member_rank_history_upgradePackageId_fkey" FOREIGN KEY ("upgradePackageId") REFERENCES "upgrade_packages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_rank_history" ADD CONSTRAINT "member_rank_history_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "settlement_events" ADD CONSTRAINT "settlement_events_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "settlement_events" ADD CONSTRAINT "settlement_events_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "settlement_events" ADD CONSTRAINT "settlement_events_processedById_fkey" FOREIGN KEY ("processedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Financial and policy invariants
ALTER TABLE "orders" ADD CONSTRAINT "orders_amounts_nonnegative" CHECK ("subtotal" >= 0 AND "shippingAmount" >= 0 AND "total" >= 0 AND "total" = "subtotal" + "shippingAmount");
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_values_valid" CHECK ("quantity" > 0 AND "retailUnitPrice" >= 0 AND "memberPriceBasis" >= 0 AND "protectedUnitPrice" >= 0 AND "lineSubtotal" >= 0 AND "calculatedPv" >= 0 AND "activeDaysPotential" >= 0);
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "bank_transfer_submissions" ADD CONSTRAINT "bank_transfer_amount_positive" CHECK ("transferAmount" > 0 AND ("slipSizeBytes" IS NULL OR "slipSizeBytes" > 0));
ALTER TABLE "member_wallets" ADD CONSTRAINT "wallet_balance_nonnegative" CHECK ("currentBalance" >= 0);
ALTER TABLE "wallet_ledger" ADD CONSTRAINT "wallet_entry_nonzero" CHECK ("amount" <> 0 AND "balanceAfter" >= 0);
ALTER TABLE "upgrade_packages" ADD CONSTRAINT "upgrade_package_values_valid" CHECK ("targetTier" IN ('MC', 'MD') AND "price" > 0 AND "pv" >= 0 AND "activeDays" >= 0);
ALTER TABLE "member_rank_history" ADD CONSTRAINT "rank_history_transition_valid" CHECK ("previousTier" <> "newTier");
