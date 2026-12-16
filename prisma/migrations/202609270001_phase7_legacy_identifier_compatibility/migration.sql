-- Bootstrap-only compatibility objects for immutable historical migrations.
-- These objects are synthetic, contain no application data, and are removed by
-- 202610025000_phase7_legacy_identifier_finalize.

DO $$
BEGIN
  IF to_regclass('public.orders') IS NULL
     OR to_regclass('public.member_profiles') IS NULL THEN
    RAISE EXCEPTION 'PHASE7_COMPATIBILITY_BASE_SCHEMA_MISSING';
  END IF;

  IF to_regclass('public."Order"') IS NOT NULL THEN
    RAISE EXCEPTION 'PHASE7_COMPATIBILITY_ORDER_IDENTIFIER_ALREADY_EXISTS';
  END IF;
END $$;

CREATE TABLE "Order" (
  "_phase8CompatibilityMarker" BOOLEAN NOT NULL DEFAULT true
);
COMMENT ON TABLE "Order" IS 'mdg:phase8:immutable-history-bootstrap-shim';

DO $$
DECLARE
  column_count INTEGER;
  id_is_text_not_null BOOLEAN;
  primary_key_is_id BOOLEAN;
  row_present BOOLEAN;
  existing_comment TEXT;
BEGIN
  IF to_regclass('public.members') IS NULL THEN
    CREATE TABLE "members" (
      "id" TEXT NOT NULL,
      CONSTRAINT "members_phase8_compatibility_pkey" PRIMARY KEY ("id")
    );
  ELSE
    SELECT count(*) INTO column_count
      FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'members';
    SELECT data_type = 'text' AND is_nullable = 'NO'
      INTO id_is_text_not_null
      FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'members' AND column_name = 'id';
    SELECT EXISTS (
      SELECT 1
        FROM pg_constraint c
        JOIN pg_attribute a
          ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
       WHERE c.conrelid = 'public.members'::regclass
         AND c.contype = 'p'
       GROUP BY c.oid
      HAVING array_agg(a.attname ORDER BY a.attnum) = ARRAY['id']::name[]
    ) INTO primary_key_is_id;
    SELECT EXISTS (SELECT 1 FROM "members") INTO row_present;
    SELECT obj_description('public.members'::regclass, 'pg_class') INTO existing_comment;

    IF column_count <> 1
       OR id_is_text_not_null IS DISTINCT FROM true
       OR primary_key_is_id IS DISTINCT FROM true
       OR row_present
       OR existing_comment IS NOT NULL THEN
      RAISE EXCEPTION 'PHASE7_COMPATIBILITY_MEMBERS_IDENTIFIER_UNSAFE';
    END IF;
  END IF;

  COMMENT ON TABLE "members" IS 'mdg:phase8:immutable-history-bootstrap-shim';
END $$;
