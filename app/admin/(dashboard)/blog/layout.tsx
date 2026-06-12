import { requirePermission } from "@/lib/auth/require-permission";

export default async function AdminBlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermission("BLOG", false);
  return children;
}
