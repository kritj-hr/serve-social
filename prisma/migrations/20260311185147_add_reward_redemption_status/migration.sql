-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RewardRedemption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rewardId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RewardRedemption_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "Reward" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RewardRedemption_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_RewardRedemption" ("createdAt", "id", "memberId", "rewardId") SELECT "createdAt", "id", "memberId", "rewardId" FROM "RewardRedemption";
DROP TABLE "RewardRedemption";
ALTER TABLE "new_RewardRedemption" RENAME TO "RewardRedemption";
CREATE INDEX "RewardRedemption_memberId_idx" ON "RewardRedemption"("memberId");
CREATE INDEX "RewardRedemption_status_idx" ON "RewardRedemption"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
