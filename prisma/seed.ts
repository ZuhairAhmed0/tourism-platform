import "dotenv/config";
import { seedDatabase } from "../src/lib/seed";
import { prisma } from "../src/lib/prisma";

async function main() {
  const result = await seedDatabase();
  console.log("تمت تعبئة قاعدة البيانات بنجاح ✅", result);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
