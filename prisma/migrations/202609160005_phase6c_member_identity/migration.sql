-- Phase 6C is additive. Existing members remain valid without identity records and are treated as UNVERIFIED.
CREATE TYPE "IdentityVerificationStatus" AS ENUM ('UNVERIFIED','PENDING','VERIFIED','REJECTED','MANUAL_REVIEW');
CREATE TYPE "BankVerificationStatus" AS ENUM ('PENDING_VERIFICATION','VERIFIED','REJECTED','MANUAL_REVIEW','DISABLED');
CREATE TYPE "NotificationPreferenceCategory" AS ENUM ('ORDERS','PAYMENTS','COMMISSION','RANK','FRIENDS','CHAT','SOCIAL_ACTIVITY','PROMOTIONS','SECURITY_ALERTS');
CREATE TYPE "ConsentType" AS ENUM ('SERVICE_TERMS','PRIVACY_NOTICE','MARKETING');
CREATE TYPE "AccountClosureStatus" AS ENUM ('REQUESTED','UNDER_REVIEW','APPROVED','REJECTED','CANCELLED');

CREATE TABLE "member_identities" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL UNIQUE, "legalFirstName" TEXT NOT NULL,
  "legalLastName" TEXT NOT NULL, "dateOfBirth" DATE, "nationalIdCiphertext" TEXT NOT NULL,
  "nationalIdLookupHash" TEXT NOT NULL UNIQUE, "nationalIdMasked" TEXT NOT NULL,
  "nationalIdFormatValid" BOOLEAN NOT NULL DEFAULT false,
  "status" "IdentityVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED', "providerReference" TEXT,
  "submittedAt" TIMESTAMP(3), "verifiedAt" TIMESTAMP(3), "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT, "rejectionReason" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "identity_verifications" (
  "id" UUID PRIMARY KEY, "identityId" UUID NOT NULL, "fromStatus" "IdentityVerificationStatus" NOT NULL,
  "toStatus" "IdentityVerificationStatus" NOT NULL, "provider" TEXT, "providerReference" TEXT,
  "reason" TEXT, "reviewedById" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "member_addresses" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL, "label" TEXT NOT NULL, "recipientName" TEXT NOT NULL,
  "mobile" TEXT NOT NULL, "addressLine1" TEXT NOT NULL, "addressLine2" TEXT, "subdistrict" TEXT NOT NULL,
  "district" TEXT NOT NULL, "province" TEXT NOT NULL, "postalCode" TEXT NOT NULL,
  "countryCode" TEXT NOT NULL DEFAULT 'TH', "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "archivedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "member_bank_accounts" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL, "bankCode" TEXT NOT NULL,
  "accountNumberCiphertext" TEXT NOT NULL, "accountLookupHash" TEXT NOT NULL,
  "accountNumberMasked" TEXT NOT NULL, "accountHolderName" TEXT NOT NULL, "normalizedHolderName" TEXT NOT NULL,
  "status" "BankVerificationStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION', "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  "providerReference" TEXT, "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "verifiedAt" TIMESTAMP(3), "reviewedAt" TIMESTAMP(3), "reviewedById" TEXT, "rejectionReason" TEXT,
  "disabledAt" TIMESTAMP(3), "withdrawalHoldUntil" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  UNIQUE("bankCode","accountLookupHash")
);
CREATE TABLE "member_notification_preferences" (
  "memberId" TEXT NOT NULL, "category" "NotificationPreferenceCategory" NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true, "updatedAt" TIMESTAMP(3) NOT NULL, PRIMARY KEY("memberId","category")
);
CREATE TABLE "consent_records" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL, "type" "ConsentType" NOT NULL,
  "policyVersion" TEXT NOT NULL, "granted" BOOLEAN NOT NULL, "source" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "account_closure_requests" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL, "status" "AccountClosureStatus" NOT NULL DEFAULT 'REQUESTED',
  "reason" TEXT, "reviewedById" TEXT, "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);

ALTER TABLE "member_identities" ADD CONSTRAINT "member_identities_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "member_identities" ADD CONSTRAINT "member_identities_reviewedById_fkey" FOREIGN KEY("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT;
ALTER TABLE "identity_verifications" ADD CONSTRAINT "identity_verifications_identityId_fkey" FOREIGN KEY("identityId") REFERENCES "member_identities"("id") ON DELETE RESTRICT;
ALTER TABLE "identity_verifications" ADD CONSTRAINT "identity_verifications_reviewedById_fkey" FOREIGN KEY("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT;
ALTER TABLE "member_addresses" ADD CONSTRAINT "member_addresses_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "member_bank_accounts" ADD CONSTRAINT "member_bank_accounts_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "member_bank_accounts" ADD CONSTRAINT "member_bank_accounts_reviewedById_fkey" FOREIGN KEY("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT;
ALTER TABLE "member_notification_preferences" ADD CONSTRAINT "member_notification_preferences_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE CASCADE;
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "account_closure_requests" ADD CONSTRAINT "account_closure_requests_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "account_closure_requests" ADD CONSTRAINT "account_closure_requests_reviewedById_fkey" FOREIGN KEY("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT;

CREATE INDEX "idx_identity_review_queue" ON "member_identities"("status","submittedAt");
CREATE INDEX "idx_identity_verification_history" ON "identity_verifications"("identityId","createdAt");
CREATE INDEX "idx_identity_verification_state" ON "identity_verifications"("toStatus","createdAt");
CREATE INDEX "idx_member_addresses_active" ON "member_addresses"("memberId","archivedAt","isDefault");
CREATE INDEX "idx_member_bank_accounts" ON "member_bank_accounts"("memberId","status","isPrimary");
CREATE INDEX "idx_bank_review_queue" ON "member_bank_accounts"("status","submittedAt");
CREATE INDEX "idx_notification_preferences" ON "member_notification_preferences"("category","enabled");
CREATE INDEX "idx_consent_member_type" ON "consent_records"("memberId","type","createdAt");
CREATE INDEX "idx_consent_policy" ON "consent_records"("type","policyVersion","createdAt");
CREATE INDEX "idx_closure_member" ON "account_closure_requests"("memberId","status","createdAt");
CREATE INDEX "idx_closure_review_queue" ON "account_closure_requests"("status","createdAt");
