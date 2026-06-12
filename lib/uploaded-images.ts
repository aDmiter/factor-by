import { cpSync, existsSync, mkdirSync, readdirSync } from "fs";
import path from "path";
import { resolveProjectRoot } from "@/lib/project-root";

const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

export type UploadedImageSubdir = "blog" | "doctors";

function getProjectRoot(): string {
  if (process.env.CLEVERMED_PROJECT_ROOT) {
    return process.env.CLEVERMED_PROJECT_ROOT;
  }
  return resolveProjectRoot();
}

/** Постоянное хранилище: `public/images/{subdir}` в корне проекта. */
export function uploadedImagesStorageDir(subdir: UploadedImageSubdir): string {
  return path.join(getProjectRoot(), "public", "images", subdir);
}

/**
 * Каталог, откуда Next standalone отдаёт `/images/{subdir}/*`.
 * На Beget это `.next/standalone/public/images/...`, даже если cwd другой.
 */
export function uploadedImagesRuntimeDir(subdir: UploadedImageSubdir): string {
  if (process.env.CLEVERMED_STANDALONE_DIR) {
    return path.join(
      process.env.CLEVERMED_STANDALONE_DIR,
      "public",
      "images",
      subdir,
    );
  }

  const root = getProjectRoot();
  const standaloneImages = path.join(
    root,
    ".next",
    "standalone",
    "public",
    "images",
    subdir,
  );
  if (existsSync(path.join(root, ".next", "standalone", "server.js"))) {
    return standaloneImages;
  }

  const cwd = process.cwd().replace(/\\/g, "/");
  if (cwd.endsWith("/.next/standalone")) {
    return path.join(process.cwd(), "public", "images", subdir);
  }

  return uploadedImagesStorageDir(subdir);
}

export function syncUploadedImagesToRuntime(subdir: UploadedImageSubdir): number {
  const src = uploadedImagesStorageDir(subdir);
  const dest = uploadedImagesRuntimeDir(subdir);
  if (path.resolve(src) === path.resolve(dest) || !existsSync(src)) {
    return 0;
  }

  mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const name of readdirSync(src)) {
    if (!IMAGE_EXT.test(name)) continue;
    cpSync(path.join(src, name), path.join(dest, name));
    count += 1;
  }
  return count;
}

export function syncAllUploadedImagesToRuntime(): number {
  return (
    syncUploadedImagesToRuntime("doctors") +
    syncUploadedImagesToRuntime("blog")
  );
}

/** Сохранить файл в storage и в runtime (если пути различаются). */
export async function writeUploadedImage(
  subdir: UploadedImageSubdir,
  filename: string,
  buffer: Buffer,
): Promise<void> {
  const { mkdir, writeFile } = await import("fs/promises");
  const storageDir = uploadedImagesStorageDir(subdir);
  await mkdir(storageDir, { recursive: true });
  await writeFile(path.join(storageDir, filename), buffer);

  const runtimeDir = uploadedImagesRuntimeDir(subdir);
  if (path.resolve(runtimeDir) !== path.resolve(storageDir)) {
    await mkdir(runtimeDir, { recursive: true });
    await writeFile(path.join(runtimeDir, filename), buffer);
  }
}
