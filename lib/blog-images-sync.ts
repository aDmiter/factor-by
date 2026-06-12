import {
  syncUploadedImagesToRuntime,
  uploadedImagesRuntimeDir,
  uploadedImagesStorageDir,
} from "@/lib/uploaded-images";

export function blogImagesStorageDir(): string {
  return uploadedImagesStorageDir("blog");
}

export function blogImagesRuntimeDir(): string {
  return uploadedImagesRuntimeDir("blog");
}

export function syncBlogImagesToRuntime(): number {
  return syncUploadedImagesToRuntime("blog");
}
