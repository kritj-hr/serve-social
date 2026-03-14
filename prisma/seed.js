/* eslint-disable @typescript-eslint/no-var-requires */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const courtsData = [
    {
      name: "Center Court",
      image:
        "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=1200&q=60",
      type: "Outdoor Hard",
      pricePerHour: 60,
      status: "AVAILABLE"
    },
    {
      name: "Court 2 – Clay",
      image:
        "https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=1200&q=60",
      type: "Clay",
      pricePerHour: 55,
      status: "AVAILABLE"
    },
    {
      name: "Indoor Court A",
      image:
        "https://images.unsplash.com/photo-1593111774897-1a38e9299c3a?auto=format&fit=crop&w=1200&q=60",
      type: "Indoor",
      pricePerHour: 70,
      status: "MAINTENANCE"
    }
  ];

  await prisma.court.createMany({ data: courtsData });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

