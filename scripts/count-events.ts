import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const count = await prisma.event.count()
  console.log(`Total events in database: ${count}`)
  
  const events = await prisma.event.findMany({
    select: { id: true, name: true, category: true }
  })
  
  console.log("\nEvents:")
  events.forEach(e => console.log(`- ${e.name} (${e.category})`))
}

main()
  .finally(async () => {
    await prisma.$disconnect()
  })
