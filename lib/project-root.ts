import path from "path";

/** Корень репозитория: на Beget cwd — `.next/standalone`, загрузки — в `public/` рядом с `.env`. */
export function resolveProjectRoot(): string {
  if (process.env.CLEVERMED_PROJECT_ROOT) {
    return process.env.CLEVERMED_PROJECT_ROOT;
  }
  const cwd = process.cwd();
  const normalized = cwd.replace(/\\/g, "/");
  if (normalized.endsWith("/.next/standalone")) {
    return path.resolve(cwd, "../..");
  }
  return cwd;
}
