-- Phase 7 approved MDG member-code sequence.
-- Existing Member.memberCode values are intentionally left unchanged.
CREATE SEQUENCE "mdg_member_code_seq"
  AS BIGINT
  INCREMENT BY 1
  MINVALUE 1
  NO MAXVALUE
  START WITH 1
  NO CYCLE
  CACHE 1;

DO $$
DECLARE
  next_member_code NUMERIC;
BEGIN
  SELECT COALESCE(MAX(SUBSTRING("memberCode" FROM 4)::NUMERIC),0)+1
    INTO next_member_code
    FROM "member_profiles"
   WHERE "memberCode" ~ '^MDG[0-9]+$';

  IF next_member_code>9223372036854775807 THEN
    RAISE EXCEPTION 'MDG member code sequence exceeds BIGINT capacity';
  END IF;

  PERFORM setval('mdg_member_code_seq'::regclass,next_member_code::BIGINT,false);
END $$;

COMMENT ON SEQUENCE "mdg_member_code_seq" IS
  'Permanent monotonic allocator shared by new registration and settled Legacy finalization';
