-- Блог «Полезно знать» + раздел BLOG в RBAC

ALTER TABLE `UserPermission`
  MODIFY `section` ENUM(
    'DASHBOARD',
    'SERVICES',
    'DOCTORS',
    'ONLINE_BOOKINGS',
    'APPOINTMENTS',
    'SETTINGS',
    'SEO',
    'REVIEWS',
    'CONTENT',
    'BLOG',
    'USERS'
  ) NOT NULL;

CREATE TABLE IF NOT EXISTS `BlogArticle` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `excerpt` TEXT NOT NULL,
    `content` LONGTEXT NOT NULL,
    `coverImageUrl` VARCHAR(191) NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `BlogArticle_slug_key`(`slug`),
    INDEX `BlogArticle_published_publishedAt_idx`(`published`, `publishedAt`),
    INDEX `BlogArticle_sortOrder_idx`(`sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `BlogTag` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BlogTag_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `BlogArticleTag` (
    `articleId` VARCHAR(191) NOT NULL,
    `tagId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`articleId`, `tagId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `BlogArticleTag`
  ADD CONSTRAINT `BlogArticleTag_articleId_fkey`
    FOREIGN KEY (`articleId`) REFERENCES `BlogArticle`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `BlogArticleTag`
  ADD CONSTRAINT `BlogArticleTag_tagId_fkey`
    FOREIGN KEY (`tagId`) REFERENCES `BlogTag`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;
