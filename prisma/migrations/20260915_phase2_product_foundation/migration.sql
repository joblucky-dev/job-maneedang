CREATE TYPE "CatalogStatus" AS ENUM ('ACTIVE','INACTIVE','SUSPENDED');
CREATE TYPE "BrandApprovalStatus" AS ENUM ('DRAFT','SUBMITTED','UNDER_REVIEW','REVISION_REQUIRED','APPROVED','REJECTED','SUSPENDED');
CREATE TYPE "ProductApprovalStatus" AS ENUM ('DRAFT','SUBMITTED','UNDER_REVIEW','REVISION_REQUIRED','APPROVED','REJECTED');
CREATE TYPE "ProductPublicationStatus" AS ENUM ('UNPUBLISHED','PUBLISHED','SUSPENDED');
CREATE TYPE "ComplianceFieldType" AS ENUM ('TEXT','NUMBER','DATE','FILE','URL');
CREATE TYPE "ComplianceDocumentStatus" AS ENUM ('PENDING','VALID','INVALID','EXPIRED','REJECTED');
CREATE TYPE "ProductMediaType" AS ENUM ('IMAGE','VIDEO','DOCUMENT');
CREATE TYPE "ProductMediaStatus" AS ENUM ('ACTIVE','INACTIVE');
CREATE TYPE "WarehouseStatus" AS ENUM ('ACTIVE','INACTIVE','SUSPENDED');
CREATE TYPE "InventoryTransactionType" AS ENUM ('OPENING','ADJUSTMENT_IN','ADJUSTMENT_OUT','RESERVE','RELEASE','SALE','RETURN','TRANSFER_IN','TRANSFER_OUT');

CREATE TABLE "brands" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "partnerId" TEXT NOT NULL, "name" TEXT NOT NULL,
  "legalName" TEXT, "slug" TEXT NOT NULL, "description" TEXT, "logoStorageKey" TEXT,
  "websiteUrl" TEXT, "countryCode" TEXT, "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE',
  "approvalStatus" "BrandApprovalStatus" NOT NULL DEFAULT 'DRAFT', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, "deletedAt" TIMESTAMP(3), CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "product_categories" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "parentId" UUID, "nameTh" TEXT NOT NULL, "nameEn" TEXT,
  "slug" TEXT NOT NULL, "description" TEXT, "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE',
  "sortOrder" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "compliance_requirements" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "code" TEXT NOT NULL, "nameTh" TEXT NOT NULL, "nameEn" TEXT,
  "description" TEXT, "fieldType" "ComplianceFieldType" NOT NULL, "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "compliance_requirements_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "product_category_requirements" (
  "categoryId" UUID NOT NULL, "requirementId" UUID NOT NULL, "isRequired" BOOLEAN NOT NULL DEFAULT true,
  "validityRequired" BOOLEAN NOT NULL DEFAULT false, "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "product_category_requirements_pkey" PRIMARY KEY ("categoryId","requirementId")
);
CREATE TABLE "products" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "partnerId" TEXT NOT NULL, "brandId" UUID NOT NULL, "categoryId" UUID NOT NULL,
  "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "shortDescription" TEXT, "description" TEXT,
  "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE', "approvalStatus" "ProductApprovalStatus" NOT NULL DEFAULT 'DRAFT',
  "publicationStatus" "ProductPublicationStatus" NOT NULL DEFAULT 'UNPUBLISHED', "supplierPrice" DECIMAL(18,2) NOT NULL,
  "memberBasePrice" DECIMAL(18,2) NOT NULL, "retailPrice" DECIMAL(18,2) NOT NULL, "requestedPv" DECIMAL(18,2),
  "createdById" TEXT NOT NULL, "updatedById" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, "deletedAt" TIMESTAMP(3), CONSTRAINT "products_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "products_money_nonnegative" CHECK ("supplierPrice">=0 AND "memberBasePrice">=0 AND "retailPrice">=0 AND ("requestedPv" IS NULL OR "requestedPv">=0))
);
CREATE TABLE "product_skus" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "productId" UUID NOT NULL, "partnerId" TEXT NOT NULL, "skuCode" TEXT NOT NULL, "barcode" TEXT,
  "name" TEXT, "attributes" JSONB NOT NULL DEFAULT '{}', "supplierPrice" DECIMAL(18,2) NOT NULL,
  "memberBasePrice" DECIMAL(18,2) NOT NULL, "retailPrice" DECIMAL(18,2) NOT NULL, "requestedPv" DECIMAL(18,2),
  "weight" DECIMAL(12,3), "length" DECIMAL(12,3), "width" DECIMAL(12,3), "height" DECIMAL(12,3),
  "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, "deletedAt" TIMESTAMP(3), CONSTRAINT "product_skus_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_skus_values_nonnegative" CHECK ("supplierPrice">=0 AND "memberBasePrice">=0 AND "retailPrice">=0 AND ("requestedPv" IS NULL OR "requestedPv">=0) AND ("weight" IS NULL OR "weight">=0) AND ("length" IS NULL OR "length">=0) AND ("width" IS NULL OR "width">=0) AND ("height" IS NULL OR "height">=0))
);
CREATE TABLE "product_media" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "productId" UUID NOT NULL, "skuId" UUID,
  "mediaType" "ProductMediaType" NOT NULL, "storageKey" TEXT NOT NULL, "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "altText" TEXT, "status" "ProductMediaStatus" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_media_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "product_compliance_documents" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "productId" UUID NOT NULL, "skuId" UUID, "requirementId" UUID NOT NULL,
  "documentNumber" TEXT, "issuedAt" TIMESTAMP(3), "expiresAt" TIMESTAMP(3), "storageKey" TEXT,
  "status" "ComplianceDocumentStatus" NOT NULL DEFAULT 'PENDING', "reviewNote" TEXT, "createdById" TEXT NOT NULL,
  "reviewedById" TEXT, "reviewedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "product_compliance_documents_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "compliance_date_order" CHECK ("expiresAt" IS NULL OR "issuedAt" IS NULL OR "expiresAt">="issuedAt")
);
CREATE TABLE "product_review_history" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "productId" UUID NOT NULL, "fromStatus" "ProductApprovalStatus" NOT NULL,
  "toStatus" "ProductApprovalStatus" NOT NULL, "actorUserId" TEXT NOT NULL, "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "product_review_history_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "product_publication_history" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "productId" UUID NOT NULL, "fromStatus" "ProductPublicationStatus" NOT NULL,
  "toStatus" "ProductPublicationStatus" NOT NULL, "actorUserId" TEXT NOT NULL, "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "product_publication_history_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "warehouses" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "partnerId" TEXT NOT NULL, "branchId" TEXT, "name" TEXT NOT NULL,
  "code" TEXT NOT NULL, "address" TEXT NOT NULL, "province" TEXT, "district" TEXT, "subdistrict" TEXT,
  "postalCode" TEXT, "latitude" DECIMAL(10,7), "longitude" DECIMAL(10,7),
  "status" "WarehouseStatus" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "inventory_balances" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "warehouseId" UUID NOT NULL, "skuId" UUID NOT NULL,
  "onHand" INTEGER NOT NULL DEFAULT 0, "reserved" INTEGER NOT NULL DEFAULT 0, "available" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "inventory_balances_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "inventory_nonnegative" CHECK ("onHand">=0 AND "reserved">=0 AND "available">=0),
  CONSTRAINT "inventory_available_consistent" CHECK ("available"="onHand"-"reserved")
);
CREATE TABLE "inventory_ledger" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "warehouseId" UUID NOT NULL, "skuId" UUID NOT NULL,
  "transactionType" "InventoryTransactionType" NOT NULL, "quantityDelta" INTEGER NOT NULL,
  "referenceType" TEXT, "referenceId" TEXT, "reason" TEXT, "actorUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "inventory_ledger_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "inventory_ledger_nonzero" CHECK ("quantityDelta"<>0)
);

CREATE UNIQUE INDEX "brands_slug_key" ON "brands"("slug");
CREATE INDEX "brands_partnerId_status_idx" ON "brands"("partnerId","status");
CREATE INDEX "brands_partnerId_approvalStatus_idx" ON "brands"("partnerId","approvalStatus");
CREATE UNIQUE INDEX "product_categories_slug_key" ON "product_categories"("slug");
CREATE INDEX "product_categories_parentId_status_sortOrder_idx" ON "product_categories"("parentId","status","sortOrder");
CREATE UNIQUE INDEX "compliance_requirements_code_key" ON "compliance_requirements"("code");
CREATE INDEX "compliance_requirements_isActive_idx" ON "compliance_requirements"("isActive");
CREATE INDEX "product_category_requirements_requirementId_idx" ON "product_category_requirements"("requirementId");
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");
CREATE UNIQUE INDEX "products_id_partnerId_key" ON "products"("id","partnerId");
CREATE INDEX "products_partnerId_approvalStatus_idx" ON "products"("partnerId","approvalStatus");
CREATE INDEX "products_publicationStatus_updatedAt_idx" ON "products"("publicationStatus","updatedAt");
CREATE INDEX "products_brandId_idx" ON "products"("brandId");
CREATE INDEX "products_categoryId_idx" ON "products"("categoryId");
CREATE INDEX "products_approvalStatus_updatedAt_idx" ON "products"("approvalStatus","updatedAt");
CREATE UNIQUE INDEX "product_skus_partnerId_skuCode_key" ON "product_skus"("partnerId","skuCode");
CREATE INDEX "product_skus_productId_status_idx" ON "product_skus"("productId","status");
CREATE INDEX "product_skus_barcode_idx" ON "product_skus"("barcode");
CREATE INDEX "product_media_productId_sortOrder_idx" ON "product_media"("productId","sortOrder");
CREATE INDEX "product_media_skuId_idx" ON "product_media"("skuId");
CREATE INDEX "product_compliance_documents_productId_requirementId_idx" ON "product_compliance_documents"("productId","requirementId");
CREATE INDEX "product_compliance_documents_skuId_requirementId_idx" ON "product_compliance_documents"("skuId","requirementId");
CREATE INDEX "product_compliance_documents_status_expiresAt_idx" ON "product_compliance_documents"("status","expiresAt");
CREATE INDEX "product_review_history_productId_createdAt_idx" ON "product_review_history"("productId","createdAt");
CREATE INDEX "product_review_history_actorUserId_createdAt_idx" ON "product_review_history"("actorUserId","createdAt");
CREATE INDEX "product_publication_history_productId_createdAt_idx" ON "product_publication_history"("productId","createdAt");
CREATE INDEX "product_publication_history_actorUserId_createdAt_idx" ON "product_publication_history"("actorUserId","createdAt");
CREATE UNIQUE INDEX "warehouses_partnerId_code_key" ON "warehouses"("partnerId","code");
CREATE INDEX "warehouses_partnerId_status_idx" ON "warehouses"("partnerId","status");
CREATE INDEX "warehouses_branchId_idx" ON "warehouses"("branchId");
CREATE UNIQUE INDEX "inventory_balances_warehouseId_skuId_key" ON "inventory_balances"("warehouseId","skuId");
CREATE INDEX "inventory_balances_skuId_idx" ON "inventory_balances"("skuId");
CREATE INDEX "inventory_ledger_warehouseId_skuId_createdAt_idx" ON "inventory_ledger"("warehouseId","skuId","createdAt");
CREATE INDEX "inventory_ledger_referenceType_referenceId_idx" ON "inventory_ledger"("referenceType","referenceId");
CREATE INDEX "inventory_ledger_actorUserId_createdAt_idx" ON "inventory_ledger"("actorUserId","createdAt");

ALTER TABLE "brands" ADD CONSTRAINT "brands_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "product_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_category_requirements" ADD CONSTRAINT "product_category_requirements_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "product_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "product_category_requirements" ADD CONSTRAINT "product_category_requirements_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "compliance_requirements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "product_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_skus" ADD CONSTRAINT "product_skus_productId_partnerId_fkey" FOREIGN KEY ("productId","partnerId") REFERENCES "products"("id","partnerId") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_skus" ADD CONSTRAINT "product_skus_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "product_compliance_documents" ADD CONSTRAINT "product_compliance_documents_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_compliance_documents" ADD CONSTRAINT "product_compliance_documents_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_compliance_documents" ADD CONSTRAINT "product_compliance_documents_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "compliance_requirements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_compliance_documents" ADD CONSTRAINT "product_compliance_documents_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_compliance_documents" ADD CONSTRAINT "product_compliance_documents_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "product_review_history" ADD CONSTRAINT "product_review_history_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_review_history" ADD CONSTRAINT "product_review_history_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_publication_history" ADD CONSTRAINT "product_publication_history_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_publication_history" ADD CONSTRAINT "product_publication_history_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "partner_branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventory_balances" ADD CONSTRAINT "inventory_balances_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inventory_balances" ADD CONSTRAINT "inventory_balances_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inventory_ledger" ADD CONSTRAINT "inventory_ledger_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inventory_ledger" ADD CONSTRAINT "inventory_ledger_skuId_fkey" FOREIGN KEY ("skuId") REFERENCES "product_skus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inventory_ledger" ADD CONSTRAINT "inventory_ledger_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
