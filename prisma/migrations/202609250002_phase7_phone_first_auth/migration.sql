-- Phase 7 phone-first authentication: Preview-only approved compatibility migration.
-- Existing unique indexes users_email_key and users_phone_key remain in place.
-- Phone canonicalization and required-on-registration are enforced by application code.
ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;
