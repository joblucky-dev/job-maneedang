-- Phase 6A is additive. It preserves every Phase 1-5A object and all financial rules.
CREATE TYPE "SocialProfileStatus" AS ENUM ('ACTIVE','SUSPENDED');
CREATE TYPE "FriendshipStatus" AS ENUM ('PENDING','ACCEPTED','REJECTED','CANCELLED');
CREATE TYPE "SocialPostVisibility" AS ENUM ('PUBLIC','FRIENDS');
CREATE TYPE "SocialContentStatus" AS ENUM ('PUBLISHED','HIDDEN','REMOVED');
CREATE TYPE "SocialMessageType" AS ENUM ('TEXT','PRODUCT');
CREATE TYPE "SocialNotificationType" AS ENUM ('FRIEND_REQUEST','FRIEND_ACCEPTED','POST_LIKED','POST_COMMENTED','NEW_MESSAGE');
CREATE TYPE "SocialReportEntityType" AS ENUM ('USER','POST','COMMENT','MESSAGE');
CREATE TYPE "SocialReportStatus" AS ENUM ('OPEN','REVIEWED','DISMISSED','ACTIONED');

ALTER TABLE "member_referral_tokens" ADD COLUMN "sourceType" TEXT, ADD COLUMN "sourceReference" TEXT;
CREATE INDEX "idx_ref_token_source" ON "member_referral_tokens"("sourceType","sourceReference");

CREATE TABLE "social_profiles" (
  "id" UUID PRIMARY KEY, "memberId" TEXT NOT NULL UNIQUE, "handle" TEXT NOT NULL UNIQUE,
  "displayName" TEXT NOT NULL, "avatarUrl" TEXT, "bio" TEXT, "showRank" BOOLEAN NOT NULL DEFAULT true,
  "status" "SocialProfileStatus" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "friendships" (
  "id" UUID PRIMARY KEY, "pairKey" TEXT NOT NULL UNIQUE, "requesterId" TEXT NOT NULL, "addresseeId" TEXT NOT NULL,
  "status" "FriendshipStatus" NOT NULL DEFAULT 'PENDING', "respondedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "friendships_no_self" CHECK ("requesterId" <> "addresseeId")
);
CREATE TABLE "social_blocks" (
  "id" UUID PRIMARY KEY, "pairKey" TEXT NOT NULL UNIQUE, "blockerId" TEXT NOT NULL, "blockedId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_blocks_no_self" CHECK ("blockerId" <> "blockedId")
);
CREATE TABLE "social_posts" (
  "id" UUID PRIMARY KEY, "authorMemberId" TEXT NOT NULL, "body" TEXT NOT NULL, "mediaMetadata" JSONB,
  "visibility" "SocialPostVisibility" NOT NULL DEFAULT 'PUBLIC', "status" "SocialContentStatus" NOT NULL DEFAULT 'PUBLISHED',
  "featuredPriority" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "social_posts_body_length" CHECK (char_length("body") BETWEEN 1 AND 2000)
);
CREATE TABLE "social_post_products" (
  "id" UUID PRIMARY KEY, "postId" UUID NOT NULL, "productId" UUID NOT NULL, "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("postId","productId"),
  CONSTRAINT "social_pin_order" CHECK ("sortOrder" BETWEEN 0 AND 2)
);
CREATE TABLE "social_post_likes" (
  "postId" UUID NOT NULL, "memberId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY("postId","memberId")
);
CREATE TABLE "social_comments" (
  "id" UUID PRIMARY KEY, "postId" UUID NOT NULL, "authorMemberId" TEXT NOT NULL, "body" TEXT NOT NULL,
  "status" "SocialContentStatus" NOT NULL DEFAULT 'PUBLISHED', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "social_comments_body_length" CHECK (char_length("body") BETWEEN 1 AND 1000)
);
CREATE TABLE "social_conversations" (
  "id" UUID PRIMARY KEY, "pairKey" TEXT NOT NULL UNIQUE, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "social_conversation_participants" (
  "conversationId" UUID NOT NULL, "memberId" TEXT NOT NULL, "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastReadAt" TIMESTAMP(3), "leftAt" TIMESTAMP(3), PRIMARY KEY("conversationId","memberId")
);
CREATE TABLE "social_messages" (
  "id" UUID PRIMARY KEY, "conversationId" UUID NOT NULL, "senderMemberId" TEXT NOT NULL,
  "type" "SocialMessageType" NOT NULL DEFAULT 'TEXT', "body" TEXT, "productId" UUID,
  "status" "SocialContentStatus" NOT NULL DEFAULT 'PUBLISHED', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_message_payload" CHECK (("type"='TEXT' AND "body" IS NOT NULL AND char_length("body") BETWEEN 1 AND 2000 AND "productId" IS NULL) OR ("type"='PRODUCT' AND "productId" IS NOT NULL))
);
CREATE TABLE "social_notifications" (
  "id" UUID PRIMARY KEY, "recipientMemberId" TEXT NOT NULL, "actorMemberId" TEXT,
  "type" "SocialNotificationType" NOT NULL, "dedupeKey" TEXT UNIQUE, "postId" UUID, "commentId" UUID,
  "conversationId" UUID, "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "social_reports" (
  "id" UUID PRIMARY KEY, "reporterMemberId" TEXT NOT NULL, "entityType" "SocialReportEntityType" NOT NULL,
  "entityReference" TEXT NOT NULL, "reason" TEXT NOT NULL, "note" TEXT, "dedupeKey" TEXT NOT NULL UNIQUE,
  "status" "SocialReportStatus" NOT NULL DEFAULT 'OPEN', "reviewedAt" TIMESTAMP(3), "reviewedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);

ALTER TABLE "social_profiles" ADD CONSTRAINT "social_profiles_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_requesterId_fkey" FOREIGN KEY("requesterId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "friendships" ADD CONSTRAINT "friendships_addresseeId_fkey" FOREIGN KEY("addresseeId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_blocks" ADD CONSTRAINT "social_blocks_blockerId_fkey" FOREIGN KEY("blockerId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_blocks" ADD CONSTRAINT "social_blocks_blockedId_fkey" FOREIGN KEY("blockedId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_posts" ADD CONSTRAINT "social_posts_authorMemberId_fkey" FOREIGN KEY("authorMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_post_products" ADD CONSTRAINT "social_post_products_postId_fkey" FOREIGN KEY("postId") REFERENCES "social_posts"("id") ON DELETE CASCADE;
ALTER TABLE "social_post_products" ADD CONSTRAINT "social_post_products_productId_fkey" FOREIGN KEY("productId") REFERENCES "products"("id") ON DELETE RESTRICT;
ALTER TABLE "social_post_likes" ADD CONSTRAINT "social_post_likes_postId_fkey" FOREIGN KEY("postId") REFERENCES "social_posts"("id") ON DELETE CASCADE;
ALTER TABLE "social_post_likes" ADD CONSTRAINT "social_post_likes_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_comments" ADD CONSTRAINT "social_comments_postId_fkey" FOREIGN KEY("postId") REFERENCES "social_posts"("id") ON DELETE CASCADE;
ALTER TABLE "social_comments" ADD CONSTRAINT "social_comments_authorMemberId_fkey" FOREIGN KEY("authorMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_conversation_participants" ADD CONSTRAINT "social_conversation_participants_conversationId_fkey" FOREIGN KEY("conversationId") REFERENCES "social_conversations"("id") ON DELETE CASCADE;
ALTER TABLE "social_conversation_participants" ADD CONSTRAINT "social_conversation_participants_memberId_fkey" FOREIGN KEY("memberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_messages" ADD CONSTRAINT "social_messages_conversationId_fkey" FOREIGN KEY("conversationId") REFERENCES "social_conversations"("id") ON DELETE RESTRICT;
ALTER TABLE "social_messages" ADD CONSTRAINT "social_messages_senderMemberId_fkey" FOREIGN KEY("senderMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_messages" ADD CONSTRAINT "social_messages_productId_fkey" FOREIGN KEY("productId") REFERENCES "products"("id") ON DELETE RESTRICT;
ALTER TABLE "social_notifications" ADD CONSTRAINT "social_notifications_recipientMemberId_fkey" FOREIGN KEY("recipientMemberId") REFERENCES "member_profiles"("id") ON DELETE CASCADE;
ALTER TABLE "social_notifications" ADD CONSTRAINT "social_notifications_actorMemberId_fkey" FOREIGN KEY("actorMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_notifications" ADD CONSTRAINT "social_notifications_postId_fkey" FOREIGN KEY("postId") REFERENCES "social_posts"("id") ON DELETE CASCADE;
ALTER TABLE "social_notifications" ADD CONSTRAINT "social_notifications_commentId_fkey" FOREIGN KEY("commentId") REFERENCES "social_comments"("id") ON DELETE CASCADE;
ALTER TABLE "social_notifications" ADD CONSTRAINT "social_notifications_conversationId_fkey" FOREIGN KEY("conversationId") REFERENCES "social_conversations"("id") ON DELETE CASCADE;
ALTER TABLE "social_reports" ADD CONSTRAINT "social_reports_reporterMemberId_fkey" FOREIGN KEY("reporterMemberId") REFERENCES "member_profiles"("id") ON DELETE RESTRICT;
ALTER TABLE "social_reports" ADD CONSTRAINT "social_reports_reviewedById_fkey" FOREIGN KEY("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT;

CREATE INDEX "idx_social_profiles_status" ON "social_profiles"("status","createdAt");
CREATE INDEX "idx_friendships_requester" ON "friendships"("requesterId","status","createdAt");
CREATE INDEX "idx_friendships_addressee" ON "friendships"("addresseeId","status","createdAt");
CREATE INDEX "idx_social_blocks_blocker" ON "social_blocks"("blockerId","createdAt");
CREATE INDEX "idx_social_blocks_blocked" ON "social_blocks"("blockedId","createdAt");
CREATE INDEX "idx_social_posts_feed" ON "social_posts"("status","visibility","featuredPriority","createdAt");
CREATE INDEX "idx_social_posts_author" ON "social_posts"("authorMemberId","status","createdAt");
CREATE INDEX "idx_social_pins_product" ON "social_post_products"("productId","createdAt");
CREATE INDEX "idx_social_likes_member" ON "social_post_likes"("memberId","createdAt");
CREATE INDEX "idx_social_comments_post" ON "social_comments"("postId","status","createdAt");
CREATE INDEX "idx_social_comments_author" ON "social_comments"("authorMemberId","createdAt");
CREATE INDEX "idx_conversations_updated" ON "social_conversations"("updatedAt");
CREATE INDEX "idx_conversation_members" ON "social_conversation_participants"("memberId","leftAt","joinedAt");
CREATE INDEX "idx_social_messages_conversation" ON "social_messages"("conversationId","createdAt");
CREATE INDEX "idx_social_messages_sender" ON "social_messages"("senderMemberId","createdAt");
CREATE INDEX "idx_notifications_unread" ON "social_notifications"("recipientMemberId","readAt","createdAt");
CREATE INDEX "idx_social_reports_queue" ON "social_reports"("status","createdAt");
CREATE INDEX "idx_social_reports_reporter" ON "social_reports"("reporterMemberId","createdAt");
