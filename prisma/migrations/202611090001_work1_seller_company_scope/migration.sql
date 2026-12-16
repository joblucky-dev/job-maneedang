ALTER TYPE "RoleCode" ADD VALUE 'COMPANY_ADMIN';

ALTER TABLE "product_seller_applications"
  ADD COLUMN "receivingCompanyId" TEXT,
  ADD CONSTRAINT "product_seller_applications_receivingCompanyId_fkey"
    FOREIGN KEY ("receivingCompanyId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "product_seller_applications_receivingCompanyId_status_idx"
  ON "product_seller_applications" ("receivingCompanyId", "status");

CREATE TABLE "seller_company_grants" (
  "companyPartnerId" TEXT NOT NULL,
  "sellerPartnerId" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revokedAt" TIMESTAMP(3),
  CONSTRAINT "seller_company_grants_pkey" PRIMARY KEY ("companyPartnerId", "sellerPartnerId"),
  CONSTRAINT "seller_company_grants_distinct_partners" CHECK ("companyPartnerId" <> "sellerPartnerId"),
  CONSTRAINT "seller_company_grants_companyPartnerId_fkey"
    FOREIGN KEY ("companyPartnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "seller_company_grants_sellerPartnerId_fkey"
    FOREIGN KEY ("sellerPartnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "seller_company_grants_applicationId_fkey"
    FOREIGN KEY ("applicationId") REFERENCES "product_seller_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "seller_company_grants_sellerPartnerId_idx" ON "seller_company_grants" ("sellerPartnerId");
CREATE UNIQUE INDEX "seller_company_grants_one_active_company"
  ON "seller_company_grants" ("sellerPartnerId") WHERE "revokedAt" IS NULL;
