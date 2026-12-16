CREATE TYPE "PartnerShopApplicationStatus" AS ENUM ('DRAFT','SUBMITTED','UNDER_REVIEW','CHANGES_REQUESTED','APPROVED','REJECTED','ACTIVE','SUSPENDED','ARCHIVED');
CREATE TYPE "PartnerShopPlacement" AS ENUM ('NORMAL','RECOMMENDED','FEATURED');

INSERT INTO "permissions" ("id","code","description") VALUES
  ('phase6j-partner-shop-view','partner-shop:view','View partner shop applications'),
  ('phase6j-partner-shop-review','partner-shop:review','Review partner shop applications'),
  ('phase6j-partner-shop-approve','partner-shop:approve','Approve partner shops'),
  ('phase6j-partner-shop-suspend','partner-shop:suspend','Suspend partner shops'),
  ('phase6j-partner-category-manage','partner-shop-category:manage','Manage partner shop categories')
ON CONFLICT ("code") DO UPDATE SET "description" = EXCLUDED."description";
INSERT INTO "role_permissions" ("roleId","permissionId")
SELECT r."id",p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."code" IN ('PARTNER_ADMIN','ADMIN','SUPER_ADMIN') AND p."code" IN ('partner-shop:view','partner-shop:review','partner-shop:approve','partner-shop:suspend','partner-shop-category:manage')
ON CONFLICT DO NOTHING;

CREATE TABLE "partner_shop_categories" (
  "id" UUID NOT NULL, "parentId" UUID, "nameTh" TEXT NOT NULL, "nameEn" TEXT NOT NULL,
  "slug" TEXT NOT NULL, "iconKey" TEXT, "description" TEXT, "taxonomyCode" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0, "isActive" BOOLEAN NOT NULL DEFAULT true,
  "isFeatured" BOOLEAN NOT NULL DEFAULT false, "archivedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_shop_categories_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "partner_shop_categories_slug_key" ON "partner_shop_categories"("slug");
CREATE INDEX "idx_partner_shop_categories_public" ON "partner_shop_categories"("isActive","sortOrder");
ALTER TABLE "partner_shop_categories" ADD CONSTRAINT "partner_shop_categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "partner_shop_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "partner_shop_applications" (
  "id" UUID NOT NULL, "reference" TEXT NOT NULL, "applicantMemberId" TEXT NOT NULL, "categoryId" UUID NOT NULL,
  "status" "PartnerShopApplicationStatus" NOT NULL DEFAULT 'DRAFT', "businessNameTh" TEXT NOT NULL,
  "businessNameEn" TEXT, "description" TEXT, "businessType" TEXT, "businessPhone" TEXT, "businessEmail" TEXT,
  "lineId" TEXT, "websiteUrl" TEXT, "addressLine" TEXT, "subdistrict" TEXT, "district" TEXT, "province" TEXT,
  "postalCode" TEXT, "countryCode" TEXT NOT NULL DEFAULT 'TH', "latitude" DECIMAL(10,7), "longitude" DECIMAL(10,7),
  "proposedDiscount" DECIMAL(5,2), "benefitDescription" TEXT, "minimumSpend" DECIMAL(18,2),
  "maximumDiscount" DECIMAL(18,2), "benefitTerms" TEXT, "submittedAt" TIMESTAMP(3), "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT, "reviewReason" TEXT, "termsVersion" TEXT, "privacyVersion" TEXT, "consentedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_shop_applications_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "partner_shop_application_discount_check" CHECK ("proposedDiscount" IS NULL OR ("proposedDiscount" >= 0 AND "proposedDiscount" <= 100)),
  CONSTRAINT "partner_shop_application_money_check" CHECK (("minimumSpend" IS NULL OR "minimumSpend" >= 0) AND ("maximumDiscount" IS NULL OR "maximumDiscount" >= 0))
);
CREATE UNIQUE INDEX "partner_shop_applications_reference_key" ON "partner_shop_applications"("reference");
CREATE INDEX "idx_shop_applications_member" ON "partner_shop_applications"("applicantMemberId","status","updatedAt");
CREATE INDEX "idx_shop_applications_review" ON "partner_shop_applications"("status","submittedAt");
ALTER TABLE "partner_shop_applications" ADD CONSTRAINT "partner_shop_applications_applicant_fkey" FOREIGN KEY ("applicantMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_shop_applications" ADD CONSTRAINT "partner_shop_applications_category_fkey" FOREIGN KEY ("categoryId") REFERENCES "partner_shop_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "partner_shop_application_hours" (
  "applicationId" UUID NOT NULL, "dayOfWeek" INTEGER NOT NULL, "isOpen" BOOLEAN NOT NULL DEFAULT false,
  "opensAt" TEXT, "closesAt" TEXT, CONSTRAINT "partner_shop_application_hours_pkey" PRIMARY KEY ("applicationId","dayOfWeek"),
  CONSTRAINT "partner_shop_application_hours_day_check" CHECK ("dayOfWeek" BETWEEN 0 AND 6)
);
ALTER TABLE "partner_shop_application_hours" ADD CONSTRAINT "partner_shop_application_hours_application_fkey" FOREIGN KEY ("applicationId") REFERENCES "partner_shop_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "partner_shops" (
  "id" UUID NOT NULL, "applicationId" UUID, "categoryId" UUID NOT NULL, "slug" TEXT NOT NULL,
  "nameTh" TEXT NOT NULL, "nameEn" TEXT, "description" TEXT,
  "status" "PartnerShopApplicationStatus" NOT NULL DEFAULT 'APPROVED', "placement" "PartnerShopPlacement" NOT NULL DEFAULT 'NORMAL',
  "publicPhone" TEXT, "publicEmail" TEXT, "lineId" TEXT, "websiteUrl" TEXT, "addressLine" TEXT,
  "subdistrict" TEXT, "district" TEXT, "province" TEXT, "postalCode" TEXT, "countryCode" TEXT NOT NULL DEFAULT 'TH',
  "latitude" DECIMAL(10,7), "longitude" DECIMAL(10,7), "approvedDiscount" DECIMAL(5,2),
  "benefitDescription" TEXT, "minimumSpend" DECIMAL(18,2), "maximumDiscount" DECIMAL(18,2), "benefitTerms" TEXT,
  "approvedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "partner_shops_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "partner_shop_discount_check" CHECK ("approvedDiscount" IS NULL OR ("approvedDiscount" >= 0 AND "approvedDiscount" <= 100)),
  CONSTRAINT "partner_shop_money_check" CHECK (("minimumSpend" IS NULL OR "minimumSpend" >= 0) AND ("maximumDiscount" IS NULL OR "maximumDiscount" >= 0))
);
CREATE UNIQUE INDEX "partner_shops_applicationId_key" ON "partner_shops"("applicationId");
CREATE UNIQUE INDEX "partner_shops_slug_key" ON "partner_shops"("slug");
CREATE INDEX "idx_partner_shops_public" ON "partner_shops"("status","placement","updatedAt");
CREATE INDEX "idx_partner_shops_category" ON "partner_shops"("categoryId","status","updatedAt");
ALTER TABLE "partner_shops" ADD CONSTRAINT "partner_shops_application_fkey" FOREIGN KEY ("applicationId") REFERENCES "partner_shop_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_shops" ADD CONSTRAINT "partner_shops_category_fkey" FOREIGN KEY ("categoryId") REFERENCES "partner_shop_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "partner_shop_ownerships" (
  "id" UUID NOT NULL, "shopId" UUID NOT NULL, "userId" TEXT NOT NULL, "memberId" TEXT, "role" TEXT NOT NULL DEFAULT 'OWNER',
  "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "partner_shop_ownerships_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "partner_shop_ownerships_shopId_userId_key" ON "partner_shop_ownerships"("shopId","userId");
CREATE UNIQUE INDEX "partner_shop_ownerships_shopId_memberId_key" ON "partner_shop_ownerships"("shopId","memberId");
CREATE INDEX "idx_partner_shop_owners_user" ON "partner_shop_ownerships"("userId","isActive");
CREATE INDEX "idx_partner_shop_owners_member" ON "partner_shop_ownerships"("memberId","isActive");
ALTER TABLE "partner_shop_ownerships" ADD CONSTRAINT "partner_shop_ownerships_shop_fkey" FOREIGN KEY ("shopId") REFERENCES "partner_shops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_shop_ownerships" ADD CONSTRAINT "partner_shop_ownerships_user_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "partner_shop_ownerships" ADD CONSTRAINT "partner_shop_ownerships_member_fkey" FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "partner_shop_hours" (
  "shopId" UUID NOT NULL, "dayOfWeek" INTEGER NOT NULL, "isOpen" BOOLEAN NOT NULL DEFAULT false,
  "opensAt" TEXT, "closesAt" TEXT, CONSTRAINT "partner_shop_hours_pkey" PRIMARY KEY ("shopId","dayOfWeek"),
  CONSTRAINT "partner_shop_hours_day_check" CHECK ("dayOfWeek" BETWEEN 0 AND 6)
);
ALTER TABLE "partner_shop_hours" ADD CONSTRAINT "partner_shop_hours_shop_fkey" FOREIGN KEY ("shopId") REFERENCES "partner_shops"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "partner_shop_documents" (
  "id" UUID NOT NULL, "applicationId" UUID NOT NULL, "documentType" TEXT NOT NULL, "storageKey" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL, "sizeBytes" INTEGER NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "partner_shop_documents_pkey" PRIMARY KEY ("id"), CONSTRAINT "partner_shop_documents_size_check" CHECK ("sizeBytes" > 0)
);
CREATE INDEX "idx_partner_shop_documents_application" ON "partner_shop_documents"("applicationId","createdAt");
ALTER TABLE "partner_shop_documents" ADD CONSTRAINT "partner_shop_documents_application_fkey" FOREIGN KEY ("applicationId") REFERENCES "partner_shop_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "partner_shop_status_history" (
  "id" UUID NOT NULL, "shopId" UUID NOT NULL, "fromStatus" "PartnerShopApplicationStatus",
  "toStatus" "PartnerShopApplicationStatus" NOT NULL, "reason" TEXT, "actorUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "partner_shop_status_history_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "idx_partner_shop_status_history" ON "partner_shop_status_history"("shopId","createdAt");
ALTER TABLE "partner_shop_status_history" ADD CONSTRAINT "partner_shop_status_history_shop_fkey" FOREIGN KEY ("shopId") REFERENCES "partner_shops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
