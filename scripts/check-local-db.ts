import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  console.log("DATABASE_URL:", process.env.DATABASE_URL);

  const meta = await prisma.$queryRawUnsafe<
    { db: string; lowerCase: number | null }[]
  >("SELECT DATABASE() as db, @@lower_case_table_names as lowerCase");
  console.log("db:", meta[0]?.db, "lower_case_table_names:", meta[0]?.lowerCase);

  const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
    "SELECT TABLE_NAME as name FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY TABLE_NAME",
  );
  console.log("tables count:", tables.length);
  console.log("tables sample:", tables.slice(0, 20).map((t) => t.name).join(", "));

  const counts = {
    doctors: await prisma.doctor.count(),
    serviceCategories: await prisma.serviceCategory.count(),
    services: await prisma.service.count(),
    prices: await prisma.price.count(),
    users: await prisma.user.count(),
  };
  console.log("counts:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

