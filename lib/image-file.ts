const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function resolveImageMimeAndExt(
  file: File,
): { mime: string; ext: string } | null {
  const name = file.name.toLowerCase();
  const extMatch = name.match(/\.(jpe?g|png|webp)$/);
  const extFromName = extMatch?.[1] === "jpeg" ? "jpg" : extMatch?.[1];

  if (file.type && MIME_TO_EXT[file.type]) {
    return { mime: file.type, ext: MIME_TO_EXT[file.type] };
  }

  if (extFromName && EXT_TO_MIME[extFromName]) {
    return { mime: EXT_TO_MIME[extFromName], ext: extFromName };
  }

  return null;
}
