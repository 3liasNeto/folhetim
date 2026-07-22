/*
  Warnings:

  - You are about to drop the column `contactEmail` on the `Page` table. All the data in the column will be lost.
  - You are about to drop the column `contactPhone` on the `Page` table. All the data in the column will be lost.
  - You are about to drop the column `contactWebsite` on the `Page` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Page" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "eventType" TEXT,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "location" TEXT,
    "address" TEXT,
    "organizer" TEXT,
    "contact" TEXT,
    "price" TEXT,
    "schedule" JSONB,
    "highlights" JSONB,
    "sections" JSONB,
    "themeColor" TEXT,
    "rawExtraction" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Page" ("address", "createdAt", "description", "endDate", "eventType", "highlights", "id", "location", "organizer", "price", "rawExtraction", "schedule", "sections", "slug", "startDate", "subtitle", "themeColor", "title", "updatedAt") SELECT "address", "createdAt", "description", "endDate", "eventType", "highlights", "id", "location", "organizer", "price", "rawExtraction", "schedule", "sections", "slug", "startDate", "subtitle", "themeColor", "title", "updatedAt" FROM "Page";
DROP TABLE "Page";
ALTER TABLE "new_Page" RENAME TO "Page";
CREATE UNIQUE INDEX "Page_slug_key" ON "Page"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
