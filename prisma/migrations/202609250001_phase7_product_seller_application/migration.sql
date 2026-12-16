-- PREPARED ONLY. Do not apply without separate Preview database approval.
-- Additive Product Seller application; no existing User, Member, Partner, Product,
-- Order, Wallet, or Partner Shop data is rewritten.

CREATE TYPE "ProductSellerApplicationStatus" AS ENUM
  ('DRAFT','PENDING_REVIEW','APPROVED','REJECTED','SUSPENDED');

CREATE TABLE "product_seller_applications" (
  "id" TEXT NOT NULL,
  "applicantUserId" TEXT NOT NULL,
  "applicantMemberId" TEXT NOT NULL,
  "partnerId" TEXT,
  "businessName" TEXT NOT NULL,
  "businessPhone" TEXT NOT NULL,
  "businessEmail" TEXT,
  "publicDescription" TEXT,
  "termsVersion" TEXT,
  "privacyVersion" TEXT,
  "consentedAt" TIMESTAMP(3),
  "status" "ProductSellerApplicationStatus" NOT NULL DEFAULT 'DRAFT',
  "submittedAt" TIMESTAMP(3),
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,
  "reviewReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "product_seller_applications_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_seller_consent_check" CHECK (
    "status" = 'DRAFT' OR
    ("termsVersion" IS NOT NULL AND "privacyVersion" IS NOT NULL
      AND "consentedAt" IS NOT NULL AND "submittedAt" IS NOT NULL)
  )
);
CREATE UNIQUE INDEX "product_seller_applications_partnerId_key"
  ON "product_seller_applications"("partnerId");
CREATE UNIQUE INDEX "idx_product_seller_one_open_member"
  ON "product_seller_applications"("applicantMemberId")
  WHERE "status" IN ('DRAFT','PENDING_REVIEW');
CREATE INDEX "idx_product_seller_member"
  ON "product_seller_applications"("applicantMemberId","status","updatedAt");
CREATE INDEX "idx_product_seller_review"
  ON "product_seller_applications"("status","submittedAt");
ALTER TABLE "product_seller_applications" ADD CONSTRAINT "product_seller_applicant_user_fkey"
  FOREIGN KEY ("applicantUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_seller_applications" ADD CONSTRAINT "product_seller_applicant_member_fkey"
  FOREIGN KEY ("applicantMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_seller_applications" ADD CONSTRAINT "product_seller_partner_fkey"
  FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_seller_applications" ADD CONSTRAINT "product_seller_reviewer_fkey"
  FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "product_seller_application_history" (
  "id" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "fromStatus" "ProductSellerApplicationStatus",
  "toStatus" "ProductSellerApplicationStatus" NOT NULL,
  "actorUserId" TEXT NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_seller_application_history_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "idx_product_seller_history"
  ON "product_seller_application_history"("applicationId","createdAt");
ALTER TABLE "product_seller_application_history" ADD CONSTRAINT "product_seller_history_application_fkey"
  FOREIGN KEY ("applicationId") REFERENCES "product_seller_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_seller_application_history" ADD CONSTRAINT "product_seller_history_actor_fkey"
  FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
