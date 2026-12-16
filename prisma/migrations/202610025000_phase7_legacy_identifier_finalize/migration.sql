-- Finalize the bootstrap compatibility objects without changing the immutable
-- historical migrations that referenced "Order" and "members".

DO $$
DECLARE
  order_comment TEXT;
  members_comment TEXT;
BEGIN
  IF to_regclass('public."Order"') IS NULL
     OR to_regclass('public.members') IS NULL THEN
    RAISE EXCEPTION 'PHASE7_COMPATIBILITY_SHIM_MISSING';
  END IF;

  SELECT obj_description('public."Order"'::regclass, 'pg_class') INTO order_comment;
  SELECT obj_description('public.members'::regclass, 'pg_class') INTO members_comment;

  IF order_comment IS DISTINCT FROM 'mdg:phase8:immutable-history-bootstrap-shim'
     OR members_comment IS DISTINCT FROM 'mdg:phase8:immutable-history-bootstrap-shim' THEN
    RAISE EXCEPTION 'PHASE7_COMPATIBILITY_SHIM_PROVENANCE_INVALID';
  END IF;

  IF EXISTS (SELECT 1 FROM "Order") OR EXISTS (SELECT 1 FROM "members") THEN
    RAISE EXCEPTION 'PHASE7_COMPATIBILITY_SHIM_NOT_EMPTY';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DeliveryMethod') THEN
    RAISE EXCEPTION 'PHASE7_DELIVERY_METHOD_TYPE_MISSING';
  END IF;
END $$;

ALTER TABLE "orders"
ADD COLUMN IF NOT EXISTS "deliveryMethod" "DeliveryMethod" NOT NULL DEFAULT 'LEGACY_UNSPECIFIED';

DO $$
DECLARE
  referenced_table TEXT;
BEGIN
  IF to_regclass('public.partner_shop_package_orders') IS NULL THEN
    RETURN;
  END IF;

  SELECT confrelid::regclass::text
    INTO referenced_table
    FROM pg_constraint
   WHERE conname = 'partner_shop_package_orders_memberId_fkey'
     AND conrelid = 'public.partner_shop_package_orders'::regclass;

  IF referenced_table IS DISTINCT FROM 'member_profiles' THEN
    ALTER TABLE "partner_shop_package_orders"
      DROP CONSTRAINT IF EXISTS "partner_shop_package_orders_memberId_fkey";
    ALTER TABLE "partner_shop_package_orders"
      ADD CONSTRAINT "partner_shop_package_orders_memberId_fkey"
      FOREIGN KEY ("memberId") REFERENCES "member_profiles"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

DROP TABLE "Order";
DROP TABLE "members";
