-- CreateTable
CREATE TABLE "binary_pv_events" (
    "id" UUID NOT NULL,
    "sourceEventId" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceMemberId" TEXT NOT NULL,
    "pv" DECIMAL(18,2) NOT NULL,
    "effectiveAt" TIMESTAMP(3) NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "reversalOfId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "binary_pv_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "binary_pv_leg_entries" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "beneficiaryMemberId" TEXT NOT NULL,
    "sourceMemberId" TEXT NOT NULL,
    "side" "BinarySide" NOT NULL,
    "pv" DECIMAL(18,2) NOT NULL,
    "depth" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "binary_pv_leg_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "binary_pv_balances" (
    "id" UUID NOT NULL,
    "memberId" TEXT NOT NULL,
    "leftLifetimePv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "rightLifetimePv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "weakLifetimePv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "leftCarryForwardPv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "rightCarryForwardPv" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "binary_pv_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "binary_settlement_cycles" (
    "id" UUID NOT NULL,
    "memberId" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "leftPv" DECIMAL(18,2) NOT NULL,
    "rightPv" DECIMAL(18,2) NOT NULL,
    "weakPv" DECIMAL(18,2) NOT NULL,
    "leftCarryForwardBefore" DECIMAL(18,2) NOT NULL,
    "rightCarryForwardBefore" DECIMAL(18,2) NOT NULL,
    "matchedPv" DECIMAL(18,2) NOT NULL,
    "leftCarryForwardAfter" DECIMAL(18,2) NOT NULL,
    "rightCarryForwardAfter" DECIMAL(18,2) NOT NULL,
    "commissionCalculationId" UUID,
    "status" TEXT NOT NULL DEFAULT 'BLOCKED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "binary_settlement_cycles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "binary_pv_events_idempotencyKey_key" ON "binary_pv_events"("idempotencyKey");

-- CreateIndex
CREATE INDEX "binary_pv_events_sourceMemberId_effectiveAt_idx" ON "binary_pv_events"("sourceMemberId", "effectiveAt");

-- CreateIndex
CREATE INDEX "binary_pv_events_sourceEventId_sourceType_idx" ON "binary_pv_events"("sourceEventId", "sourceType");

-- CreateIndex
CREATE INDEX "binary_pv_leg_entries_beneficiaryMemberId_side_createdAt_idx" ON "binary_pv_leg_entries"("beneficiaryMemberId", "side", "createdAt");

-- CreateIndex
CREATE INDEX "binary_pv_leg_entries_sourceMemberId_createdAt_idx" ON "binary_pv_leg_entries"("sourceMemberId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "binary_pv_leg_entries_eventId_beneficiaryMemberId_key" ON "binary_pv_leg_entries"("eventId", "beneficiaryMemberId");

-- CreateIndex
CREATE UNIQUE INDEX "binary_pv_balances_memberId_key" ON "binary_pv_balances"("memberId");

-- CreateIndex
CREATE INDEX "binary_settlement_cycles_memberId_createdAt_idx" ON "binary_settlement_cycles"("memberId", "createdAt");

-- CreateIndex
CREATE INDEX "binary_settlement_cycles_commissionCalculationId_idx" ON "binary_settlement_cycles"("commissionCalculationId");

-- CreateIndex
CREATE UNIQUE INDEX "binary_settlement_cycles_memberId_periodKey_key" ON "binary_settlement_cycles"("memberId", "periodKey");

-- AddForeignKey
ALTER TABLE "binary_pv_events" ADD CONSTRAINT "binary_pv_events_sourceMemberId_fkey" FOREIGN KEY ("sourceMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_pv_events" ADD CONSTRAINT "binary_pv_events_reversalOfId_fkey" FOREIGN KEY ("reversalOfId") REFERENCES "binary_pv_events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_pv_leg_entries" ADD CONSTRAINT "binary_pv_leg_entries_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "binary_pv_events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_pv_leg_entries" ADD CONSTRAINT "binary_pv_leg_entries_beneficiaryMemberId_fkey" FOREIGN KEY ("beneficiaryMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_pv_leg_entries" ADD CONSTRAINT "binary_pv_leg_entries_sourceMemberId_fkey" FOREIGN KEY ("sourceMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_pv_balances" ADD CONSTRAINT "binary_pv_balances_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_settlement_cycles" ADD CONSTRAINT "binary_settlement_cycles_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "binary_settlement_cycles" ADD CONSTRAINT "binary_settlement_cycles_commissionCalculationId_fkey" FOREIGN KEY ("commissionCalculationId") REFERENCES "commission_calculations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
