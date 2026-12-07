-- CreateTable
CREATE TABLE "gold_rate_snapshot" (
    "id" TEXT NOT NULL,
    "k24" DECIMAL(10,2) NOT NULL,
    "k22" DECIMAL(10,2) NOT NULL,
    "k21" DECIMAL(10,2) NOT NULL,
    "k18" DECIMAL(10,2) NOT NULL,
    "k14" DECIMAL(10,2) NOT NULL,
    "estimated" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL,
    "sourceUpdated" TEXT,
    "spotUsdPerOz" DECIMAL(12,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gold_rate_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "gold_rate_snapshot_estimated_createdAt_idx" ON "gold_rate_snapshot"("estimated", "createdAt");

-- CreateIndex
CREATE INDEX "gold_rate_snapshot_createdAt_idx" ON "gold_rate_snapshot"("createdAt");

