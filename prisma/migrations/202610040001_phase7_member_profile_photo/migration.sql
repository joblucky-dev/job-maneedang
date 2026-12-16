ALTER TABLE "member_profiles"
ADD COLUMN "profile_photo_media_asset_id" UUID;

CREATE UNIQUE INDEX "member_profiles_profile_photo_media_asset_id_key"
ON "member_profiles"("profile_photo_media_asset_id");

ALTER TABLE "member_profiles"
ADD CONSTRAINT "member_profiles_profile_photo_media_asset_id_fkey"
FOREIGN KEY ("profile_photo_media_asset_id")
REFERENCES "media_assets"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;

