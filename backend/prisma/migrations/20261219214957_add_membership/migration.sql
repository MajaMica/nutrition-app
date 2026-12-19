-- AlterTable
ALTER TABLE "users" ADD COLUMN     "tier" TEXT NOT NULL DEFAULT 'free',
ADD COLUMN     "tier_expires_at" TIMESTAMP(3),
ADD COLUMN     "tier_source" TEXT NOT NULL DEFAULT 'free';

-- CreateTable
CREATE TABLE "membership_audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "admin_id" TEXT NOT NULL,
    "admin_email" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membership_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "membership_audit_logs_user_id_idx" ON "membership_audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "membership_audit_logs_created_at_idx" ON "membership_audit_logs"("created_at");
