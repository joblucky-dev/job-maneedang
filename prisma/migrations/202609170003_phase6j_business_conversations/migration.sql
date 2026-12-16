BEGIN;

CREATE TYPE "ConversationType" AS ENUM ('FRIEND_DIRECT','PRODUCT_SELLER','PARTNER_SHOP_SUPPORT');
CREATE TYPE "ConversationParticipantRole" AS ENUM ('MEMBER_CUSTOMER','FRIEND_MEMBER','STORE_OWNER','STORE_AGENT','PARTNER_SHOP_OWNER','PARTNER_SHOP_AGENT');

ALTER TABLE "social_conversations" ALTER COLUMN "pairKey" DROP NOT NULL;
ALTER TABLE "social_conversations" ADD COLUMN "type" "ConversationType" NOT NULL DEFAULT 'FRIEND_DIRECT';
ALTER TABLE "social_conversations" ADD COLUMN "businessKey" TEXT;
ALTER TABLE "social_conversations" ADD COLUMN "partnerId" TEXT;
ALTER TABLE "social_conversations" ADD COLUMN "partnerShopId" UUID;
ALTER TABLE "social_conversation_participants" ADD COLUMN "id" UUID NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE "social_conversation_participants" ADD COLUMN "userId" TEXT;
ALTER TABLE "social_conversation_participants" ADD COLUMN "role" "ConversationParticipantRole" NOT NULL DEFAULT 'FRIEND_MEMBER';
UPDATE "social_conversation_participants" p SET "userId" = m."userId" FROM "member_profiles" m WHERE m."id" = p."memberId";
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "social_conversation_participants" WHERE "userId" IS NULL) THEN
    RAISE EXCEPTION 'Historical conversation participant has no resolvable User';
  END IF;
  IF EXISTS (SELECT 1 FROM "social_conversation_participants" GROUP BY "conversationId","userId" HAVING COUNT(*) > 1) THEN
    RAISE EXCEPTION 'Duplicate conversation/user participant identity';
  END IF;
END $$;
ALTER TABLE "social_conversation_participants" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "social_conversation_participants" DROP CONSTRAINT "social_conversation_participants_pkey";
ALTER TABLE "social_conversation_participants" ADD CONSTRAINT "social_conversation_participants_pkey" PRIMARY KEY ("id");
ALTER TABLE "social_conversation_participants" ALTER COLUMN "memberId" DROP NOT NULL;
CREATE UNIQUE INDEX "social_conversation_participants_conversation_user_key" ON "social_conversation_participants"("conversationId","userId");
CREATE UNIQUE INDEX "social_conversation_participants_conversation_member_key" ON "social_conversation_participants"("conversationId","memberId");
CREATE INDEX "idx_conversation_users" ON "social_conversation_participants"("userId","leftAt","joinedAt");
ALTER TABLE "social_conversation_participants" ADD CONSTRAINT "social_conversation_participants_user_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "social_conversation_participants" ADD CONSTRAINT "social_conversation_participant_identity_check" CHECK (
  ("role" IN ('FRIEND_MEMBER','MEMBER_CUSTOMER') AND "memberId" IS NOT NULL) OR
  ("role" IN ('STORE_OWNER','STORE_AGENT','PARTNER_SHOP_OWNER','PARTNER_SHOP_AGENT'))
);

ALTER TABLE "social_messages" ADD COLUMN "senderUserId" TEXT;
UPDATE "social_messages" msg SET "senderUserId" = m."userId" FROM "member_profiles" m WHERE m."id" = msg."senderMemberId";
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "social_messages" WHERE "senderUserId" IS NULL) THEN
    RAISE EXCEPTION 'Historical social message has no resolvable User author';
  END IF;
END $$;
ALTER TABLE "social_messages" ALTER COLUMN "senderUserId" SET NOT NULL;
ALTER TABLE "social_messages" ALTER COLUMN "senderMemberId" DROP NOT NULL;
CREATE INDEX "idx_social_messages_user" ON "social_messages"("senderUserId","createdAt");
ALTER TABLE "social_messages" ADD CONSTRAINT "social_messages_sender_user_fkey" FOREIGN KEY ("senderUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "social_conversations_businessKey_key" ON "social_conversations"("businessKey");
CREATE INDEX "idx_conversations_seller" ON "social_conversations"("type","partnerId","updatedAt");
CREATE INDEX "idx_conversations_shop" ON "social_conversations"("type","partnerShopId","updatedAt");
ALTER TABLE "social_conversations" ADD CONSTRAINT "social_conversations_partner_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "social_conversations" ADD CONSTRAINT "social_conversations_partner_shop_fkey" FOREIGN KEY ("partnerShopId") REFERENCES "partner_shops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "social_conversations" ADD CONSTRAINT "social_conversations_context_check" CHECK (
  ("type" = 'FRIEND_DIRECT' AND "pairKey" IS NOT NULL AND "businessKey" IS NULL AND "partnerId" IS NULL AND "partnerShopId" IS NULL) OR
  ("type" = 'PRODUCT_SELLER' AND "pairKey" IS NULL AND "businessKey" IS NOT NULL AND "partnerId" IS NOT NULL AND "partnerShopId" IS NULL) OR
  ("type" = 'PARTNER_SHOP_SUPPORT' AND "pairKey" IS NULL AND "businessKey" IS NOT NULL AND "partnerId" IS NULL AND "partnerShopId" IS NOT NULL)
);

CREATE TABLE "business_conversation_contexts" (
  "id" UUID NOT NULL, "conversationId" UUID NOT NULL, "productId" UUID NOT NULL, "skuId" UUID,
  "partnerId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_conversation_contexts_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "business_conversation_contexts_conversationId_key" ON "business_conversation_contexts"("conversationId");
CREATE INDEX "idx_business_context_product" ON "business_conversation_contexts"("partnerId","productId");
CREATE UNIQUE INDEX "product_skus_id_partnerId_key" ON "product_skus"("id","partnerId");
ALTER TABLE "business_conversation_contexts" ADD CONSTRAINT "business_context_conversation_fkey" FOREIGN KEY ("conversationId") REFERENCES "social_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_conversation_contexts" ADD CONSTRAINT "business_context_product_fkey" FOREIGN KEY ("productId","partnerId") REFERENCES "products"("id","partnerId") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "business_conversation_contexts" ADD CONSTRAINT "business_context_sku_fkey" FOREIGN KEY ("skuId","partnerId") REFERENCES "product_skus"("id","partnerId") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "business_conversation_contexts" ADD CONSTRAINT "business_context_partner_fkey" FOREIGN KEY ("partnerId") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
