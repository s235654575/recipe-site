import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "主食", slug: "main", sortOrder: 0 },
  { name: "湯品", slug: "soup", sortOrder: 1 },
  { name: "甜點", slug: "dessert", sortOrder: 2 },
  { name: "小食／開胃", slug: "snack", sortOrder: 3 },
  { name: "飲品", slug: "drink", sortOrder: 4 },
];

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: c,
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
