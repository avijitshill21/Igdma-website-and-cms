-- AlterTable
ALTER TABLE `MediaAsset`
  ADD COLUMN `title` VARCHAR(255) NULL,
  ADD COLUMN `resourceType` VARCHAR(30) NOT NULL DEFAULT 'image',
  ADD COLUMN `storageProvider` VARCHAR(40) NOT NULL DEFAULT 'cloudinary',
  ADD COLUMN `providerPublicId` VARCHAR(255) NULL,
  ADD COLUMN `caption` VARCHAR(500) NULL,
  ADD COLUMN `description` TEXT NULL,
  ADD COLUMN `variantsJson` JSON NULL;

-- CreateIndex
CREATE INDEX `MediaAsset_resourceType_deletedAt_idx` ON `MediaAsset`(`resourceType`, `deletedAt`);
