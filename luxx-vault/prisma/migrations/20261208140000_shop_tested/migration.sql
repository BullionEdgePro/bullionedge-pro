-- The "tested by the shop" badge columns lose the old brand name. Renamed, so no data is lost.
ALTER TABLE "listing" RENAME COLUMN "luxxTestedAt" TO "shopTestedAt";
ALTER TABLE "listing" RENAME COLUMN "luxxTestResult" TO "shopTestResult";
