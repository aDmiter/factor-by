import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedResponse } from "@/lib/admin-api";
import { DOCTOR_IMAGE_PUBLIC_PREFIX, MAX_DOCTOR_IMAGE_BYTES } from "@/lib/doctors";
import { resolveImageMimeAndExt } from "@/lib/image-file";
import {
  syncUploadedImagesToRuntime,
  writeUploadedImage,
} from "@/lib/uploaded-images";

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
  }

  const resolved = resolveImageMimeAndExt(file);
  if (!resolved) {
    return NextResponse.json(
      { error: "Допустимы только JPEG, PNG и WebP" },
      { status: 400 },
    );
  }

  if (file.size > MAX_DOCTOR_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Размер файла не должен превышать 5 МБ" },
      { status: 400 },
    );
  }

  try {
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${resolved.ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeUploadedImage("doctors", filename, buffer);
    syncUploadedImagesToRuntime("doctors");

    const imageUrl = `${DOCTOR_IMAGE_PUBLIC_PREFIX}/${filename}`;
    return NextResponse.json({ imageUrl });
  } catch (err) {
    console.error("[doctors] upload:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Не удалось загрузить фото",
      },
      { status: 500 },
    );
  }
}
