export function excerptFromHtml(html: string, maxLength = 220): string {
  const text = html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export async function uniqueBlogSlug(
  base: string,
  excludeId?: string,
): Promise<string> {
  const { prisma } = await import("@/lib/prisma");
  let slug = base || "article";
  let counter = 1;
  while (true) {
    const existing = await prisma.blogArticle.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });
    if (!existing) return slug;
    counter += 1;
    slug = `${base}-${counter}`;
  }
}
