import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const events = await prisma.event.findMany({
    select: { id: true, name: true, date: true, day: true }
  })
  
  console.log("Current events in database:\n")
  events.forEach(e => {
    console.log(`ID: ${e.id} | Day: ${e.day} | Date: ${e.date} | ${e.name}`)
  })
}

main()
  .finally(async () => {
    await prisma.$disconnect()
  })
