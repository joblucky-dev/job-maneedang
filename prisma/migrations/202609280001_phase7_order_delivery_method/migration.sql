-- Phase 7: explicit Order delivery method.
-- Historical rows intentionally remain unclassified; no inference from free text.
CREATE TYPE "DeliveryMethod" AS ENUM ('LEGACY_UNSPECIFIED', 'OFFICE_PICKUP', 'DELIVERY');

ALTER TABLE "Order"
ADD COLUMN "deliveryMethod" "DeliveryMethod" NOT NULL DEFAULT 'LEGACY_UNSPECIFIED';
