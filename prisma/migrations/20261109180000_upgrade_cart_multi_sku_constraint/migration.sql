BEGIN;
ALTER TABLE "upgrade_packages"
  DROP CONSTRAINT "upgrade_package_values_valid",
  ADD CONSTRAINT "upgrade_package_values_valid" CHECK (
    (
      "targetTier" IN ('MC', 'MD')
      OR (
        "targetTier" IN ('ST', 'SST')
        AND (
          ("status" = 'DRAFT' AND NOT "enabled")
          OR (
            "versionCode" ~ ('^UPGRADE-CART-TEST-V1-' || "targetTier"::text || '(-[A-Za-z0-9._-]{1,64})?$')
            AND "policyVersion" = 'UPGRADE-CART-TEST-PV-V1'
          )
        )
      )
    )
    AND "price" > 0 AND "pv" >= 0 AND "activeDays" >= 0
  );
COMMIT;
