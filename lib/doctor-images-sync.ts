import {
  syncUploadedImagesToRuntime,
  uploadedImagesRuntimeDir,
  uploadedImagesStorageDir,
} from "@/lib/uploaded-images";

/** @deprecated используйте uploadedImagesStorageDir("doctors") */
export function doctorImagesStorageDir(): string {
  return uploadedImagesStorageDir("doctors");
}

/** @deprecated используйте uploadedImagesRuntimeDir("doctors") */
export function doctorImagesRuntimeDir(): string {
  return uploadedImagesRuntimeDir("doctors");
}

/** Копирует загруженные фото врачей в runtime `public`. */
export function syncDoctorImagesToRuntime(): number {
  return syncUploadedImagesToRuntime("doctors");
}
