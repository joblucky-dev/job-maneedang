-- Phase 7 Legacy finalization: additive, nullable and non-destructive.
-- Rollback (only after confirming no pending Legacy flow depends on these fields):
--   DROP INDEX IF EXISTS "idx_legacy_applications_sponsor_status";
--   ALTER TABLE "legacy_member_applications" DROP CONSTRAINT IF EXISTS "legacy_member_applications_sponsorMemberId_fkey";
--   ALTER TABLE "legacy_member_applications" DROP COLUMN IF EXISTS "pendingPasswordHash";
--   ALTER TABLE "legacy_member_applications" DROP COLUMN IF EXISTS "sponsorMemberId";

ALTER TABLE "legacy_member_applications"
  ADD COLUMN "sponsorMemberId" TEXT,
  ADD COLUMN "pendingPasswordHash" TEXT;

CREATE INDEX "idx_legacy_applications_sponsor_status"
  ON "legacy_member_applications"("sponsorMemberId", "status");

ALTER TABLE "legacy_member_applications"
  ADD CONSTRAINT "legacy_member_applications_sponsorMemberId_fkey"
  FOREIGN KEY ("sponsorMemberId") REFERENCES "member_profiles"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
