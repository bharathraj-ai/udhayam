import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("Updating event dates to March 2 or March 3, 2025...")

  // Update day 1 events to March 2
  const day1Update = await prisma.event.updateMany({
    where: { day: 1 },
    data: { date: "March 2, 2025" }
  })
  console.log(`✓ Updated ${day1Update.count} Day 1 events to March 2, 2025`)

  // Update day 2 events to March 3
  const day2Update = await prisma.event.updateMany({
    where: { day: 2 },
    data: { date: "March 3, 2025" }
  })
  console.log(`✓ Updated ${day2Update.count} Day 2 events to March 3, 2025`)

  // Update any events without a day assignment - alternate between March 2 and 3
  const nullDayEvents = await prisma.event.findMany({
    where: { day: null }
  })
  
  for (let i = 0; i < nullDayEvents.length; i++) {
    const newDay = (i % 2) + 1
    const newDate = newDay === 1 ? "March 2, 2025" : "March 3, 2025"
    await prisma.event.update({
      where: { id: nullDayEvents[i].id },
      data: { date: newDate, day: newDay }
    })
    console.log(`✓ Updated "${nullDayEvents[i].name}" to ${newDate} (Day ${newDay})`)
  }

  console.log("\n✓ All event dates updated!")
}

main()
  .catch((e) => {
    console.error("Error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
