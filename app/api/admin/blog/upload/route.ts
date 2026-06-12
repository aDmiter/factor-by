import { NextResponse } from "next/server";
import { requireAdminSession, unauthorizedResponse } from "@/lib/admin-api";
import { saveBlogCoverImage } from "@/lib/blog-mutations";

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
    }

    const imageUrl = await saveBlogCoverImage(file);
    return NextResponse.json({ imageUrl });
  } catch (err) {
    console.error("[blog API] upload:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Не удалось загрузить фото",
      },
      { status: 500 },
    );
  }
}
