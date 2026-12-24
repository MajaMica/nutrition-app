-- CreateTable
CREATE TABLE "feature_tier_access" (
    "feature" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "updated_by_id" TEXT,
    "updated_by_email" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feature_tier_access_pkey" PRIMARY KEY ("feature","tier")
);

-- CreateTable
CREATE TABLE "user_features" (
    "user_id" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "granted_by_id" TEXT NOT NULL,
    "granted_by_email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_features_pkey" PRIMARY KEY ("user_id","feature")
);

-- CreateTable
CREATE TABLE "support_messages" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "sender_role" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "support_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_features_feature_idx" ON "user_features"("feature");

-- CreateIndex
CREATE INDEX "support_messages_user_id_created_at_idx" ON "support_messages"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "support_messages_user_id_sender_role_read_at_idx" ON "support_messages"("user_id", "sender_role", "read_at");

-- AddForeignKey
ALTER TABLE "user_features" ADD CONSTRAINT "user_features_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
