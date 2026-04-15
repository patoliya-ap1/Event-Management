import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const events = await prisma.event.findMany();
  for (const ev of events) {
    if (ev.price === 0) {
      // Random price between 500 and 5000 in steps of 100
      const price = Math.floor(Math.random() * 46 + 5) * 100;
      await prisma.event.update({
        where: { id: ev.id },
        data: { price }
      });
      console.log(`Updated event ${ev.title} with price ₹${price}`);
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log("Done seeding prices.");
  });
