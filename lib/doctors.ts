import { slugifyText } from "@/lib/slug";

export function formatDoctorName(parts: {
  lastName: string;
  firstName: string;
  middleName?: string | null;
}): string {
  return [parts.lastName, parts.firstName, parts.middleName]
    .filter(Boolean)
    .join(" ")
    .trim();
}

export function slugifyDoctorName(name: string): string {
  return slugifyText(name);
}

export function parseFullName(fullName: string): {
  lastName: string;
  firstName: string;
  middleName: string | null;
} {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) {
    return { lastName: "", firstName: "", middleName: null };
  }
  if (parts.length === 1) {
    return { lastName: parts[0], firstName: "", middleName: null };
  }
  if (parts.length === 2) {
    return { lastName: parts[0], firstName: parts[1], middleName: null };
  }
  return {
    lastName: parts[0],
    firstName: parts[1],
    middleName: parts.slice(2).join(" "),
  };
}

export const DOCTOR_IMAGE_DIR = "public/images/doctors";
export const DOCTOR_IMAGE_PUBLIC_PREFIX = "/images/doctors";

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_DOCTOR_IMAGE_BYTES = 5 * 1024 * 1024;
