-- MDG Phase 8 Network Integrity (Owner-approved, Preview first)
-- This migration never repairs, rewrites, or deletes network data. Every
-- preflight check raises and rolls the migration back if the existing graph is
-- ambiguous or unsafe.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM member_sponsor_history
    WHERE "effectiveTo" IS NULL
    GROUP BY "memberId" HAVING count(*) > 1
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_DUPLICATE_CURRENT_SPONSOR'; END IF;

  IF EXISTS (
    SELECT 1 FROM binary_placement_history
    WHERE "effectiveTo" IS NULL
    GROUP BY "memberId" HAVING count(*) > 1
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_DUPLICATE_CURRENT_BINARY_MEMBER'; END IF;

  IF EXISTS (
    SELECT 1 FROM binary_placement_history
    WHERE "effectiveTo" IS NULL AND "uplineId" IS NOT NULL
    GROUP BY "uplineId", side HAVING count(*) > 1
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_DUPLICATE_CURRENT_BINARY_SLOT'; END IF;

  IF EXISTS (
    SELECT 1 FROM member_sponsor_history
    WHERE "memberId" = "sponsorId"
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_SPONSOR_SELF_REFERENCE'; END IF;

  IF EXISTS (
    SELECT 1 FROM binary_placement_history
    WHERE "memberId" = "uplineId"
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_BINARY_SELF_REFERENCE'; END IF;

  IF EXISTS (
    SELECT 1 FROM binary_placement_history
    WHERE ("uplineId" IS NULL) <> (side IS NULL)
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_BINARY_NULL_PAIR'; END IF;

  IF EXISTS (
    SELECT 1 FROM member_sponsor_history
    WHERE "effectiveTo" IS NOT NULL AND "effectiveTo" <= "effectiveFrom"
  ) OR EXISTS (
    SELECT 1 FROM binary_placement_history
    WHERE "effectiveTo" IS NOT NULL AND "effectiveTo" <= "effectiveFrom"
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_INVALID_EFFECTIVE_PERIOD'; END IF;

  IF EXISTS (
    SELECT 1
    FROM member_sponsor_history a
    JOIN member_sponsor_history b
      ON a."memberId" = b."memberId" AND a.id < b.id
    WHERE tsrange(a."effectiveFrom", a."effectiveTo", '[)')
       && tsrange(b."effectiveFrom", b."effectiveTo", '[)')
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_OVERLAPPING_SPONSOR_HISTORY'; END IF;

  IF EXISTS (
    SELECT 1
    FROM binary_placement_history a
    JOIN binary_placement_history b
      ON a."memberId" = b."memberId" AND a.id < b.id
    WHERE tsrange(a."effectiveFrom", a."effectiveTo", '[)')
       && tsrange(b."effectiveFrom", b."effectiveTo", '[)')
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_OVERLAPPING_BINARY_MEMBER_HISTORY'; END IF;

  IF EXISTS (
    SELECT 1
    FROM binary_placement_history a
    JOIN binary_placement_history b
      ON a."uplineId" = b."uplineId" AND a.side = b.side AND a.id < b.id
    WHERE a."uplineId" IS NOT NULL
      AND tsrange(a."effectiveFrom", a."effectiveTo", '[)')
       && tsrange(b."effectiveFrom", b."effectiveTo", '[)')
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_OVERLAPPING_BINARY_SLOT_HISTORY'; END IF;

  IF EXISTS (
    WITH RECURSIVE sponsor_walk(root_id, node_id) AS (
      SELECT s."memberId", s."sponsorId"
      FROM member_sponsor_history s
      WHERE s."effectiveTo" IS NULL AND s."sponsorId" IS NOT NULL
      UNION
      SELECT w.root_id, s."sponsorId"
      FROM sponsor_walk w
      JOIN member_sponsor_history s ON s."memberId" = w.node_id
      WHERE s."effectiveTo" IS NULL AND s."sponsorId" IS NOT NULL
    ) SELECT 1 FROM sponsor_walk WHERE root_id = node_id
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_SPONSOR_CYCLE'; END IF;

  IF EXISTS (
    WITH RECURSIVE binary_walk(root_id, node_id) AS (
      SELECT b."memberId", b."uplineId"
      FROM binary_placement_history b
      WHERE b."effectiveTo" IS NULL AND b."uplineId" IS NOT NULL
      UNION
      SELECT w.root_id, b."uplineId"
      FROM binary_walk w
      JOIN binary_placement_history b ON b."memberId" = w.node_id
      WHERE b."effectiveTo" IS NULL AND b."uplineId" IS NOT NULL
    ) SELECT 1 FROM binary_walk WHERE root_id = node_id
  ) THEN RAISE EXCEPTION 'PHASE8_PREFLIGHT_BINARY_CYCLE'; END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE member_sponsor_history
  ADD CONSTRAINT member_sponsor_no_self_ck
    CHECK ("sponsorId" IS NULL OR "memberId" <> "sponsorId"),
  ADD CONSTRAINT member_sponsor_effective_period_ck
    CHECK ("effectiveTo" IS NULL OR "effectiveTo" > "effectiveFrom"),
  ADD CONSTRAINT member_sponsor_period_no_overlap
    EXCLUDE USING gist (
      "memberId" WITH =,
      tsrange("effectiveFrom", "effectiveTo", '[)') WITH &&
    );

ALTER TABLE binary_placement_history
  ADD CONSTRAINT binary_placement_no_self_ck
    CHECK ("uplineId" IS NULL OR "memberId" <> "uplineId"),
  ADD CONSTRAINT binary_placement_parent_side_pair_ck
    CHECK (("uplineId" IS NULL AND side IS NULL) OR ("uplineId" IS NOT NULL AND side IS NOT NULL)),
  ADD CONSTRAINT binary_placement_effective_period_ck
    CHECK ("effectiveTo" IS NULL OR "effectiveTo" > "effectiveFrom"),
  ADD CONSTRAINT binary_member_period_no_overlap
    EXCLUDE USING gist (
      "memberId" WITH =,
      tsrange("effectiveFrom", "effectiveTo", '[)') WITH &&
    ),
  ADD CONSTRAINT binary_slot_period_no_overlap
    EXCLUDE USING gist (
      "uplineId" WITH =,
      side WITH =,
      tsrange("effectiveFrom", "effectiveTo", '[)') WITH &&
    ) WHERE ("uplineId" IS NOT NULL);

CREATE UNIQUE INDEX member_sponsor_one_current_uidx
  ON member_sponsor_history ("memberId")
  WHERE "effectiveTo" IS NULL;

CREATE INDEX member_sponsor_current_children_idx
  ON member_sponsor_history ("sponsorId", "memberId")
  WHERE "effectiveTo" IS NULL;

CREATE UNIQUE INDEX binary_member_one_current_uidx
  ON binary_placement_history ("memberId")
  WHERE "effectiveTo" IS NULL;

CREATE UNIQUE INDEX binary_direct_slot_one_current_uidx
  ON binary_placement_history ("uplineId", side)
  WHERE "effectiveTo" IS NULL AND "uplineId" IS NOT NULL;

CREATE INDEX binary_current_children_idx
  ON binary_placement_history ("uplineId", side, "memberId")
  WHERE "effectiveTo" IS NULL;
