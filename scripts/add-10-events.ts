import { PrismaClient, EventCategory } from "@prisma/client"

const prisma = new PrismaClient()

const newEvents = [
  {
    name: "Cloud Computing Summit",
    description: "Explore the latest in cloud technologies including AWS, Azure, and GCP. Hands-on labs and expert sessions.",
    category: EventCategory.Technical,
    date: "March 4, 2025",
    time: "9:00 AM - 4:00 PM",
    location: "Tech Auditorium",
    capacity: 150,
    fee: 0,
    day: 1,
  },
  {
    name: "Mobile App Development Challenge",
    description: "Build a mobile app from scratch in 6 hours. Flutter, React Native, or native development - your choice!",
    category: EventCategory.Technical,
    date: "March 4, 2025",
    time: "10:00 AM - 4:00 PM",
    location: "Mobile Lab",
    capacity: 80,
    fee: 0,
    day: 1,
  },
  {
    name: "Bollywood Night",
    description: "Dance to the beats of Bollywood! Solo and group performances celebrating Indian cinema music.",
    category: EventCategory.Cultural,
    date: "March 4, 2025",
    time: "6:00 PM - 10:00 PM",
    location: "Main Auditorium",
    capacity: 500,
    fee: 0,
    day: 1,
  },
  {
    name: "Street Art Competition",
    description: "Express yourself through graffiti and street art. Transform walls into masterpieces!",
    category: EventCategory.Cultural,
    date: "March 4, 2025",
    time: "11:00 AM - 3:00 PM",
    location: "Art Plaza",
    capacity: 60,
    fee: 0,
    day: 1,
  },
  {
    name: "Football Tournament",
    description: "5-a-side football tournament. Fast-paced action on the turf. Bring your A-game!",
    category: EventCategory.Sports,
    date: "March 5, 2025",
    time: "7:00 AM - 5:00 PM",
    location: "Football Ground",
    capacity: 120,
    fee: 50,
    day: 2,
  },
  {
    name: "Table Tennis Championship",
    description: "Singles and doubles table tennis competition. Quick reflexes and precision shots!",
    category: EventCategory.Sports,
    date: "March 5, 2025",
    time: "9:00 AM - 3:00 PM",
    location: "Indoor Sports Hall",
    capacity: 64,
    fee: 30,
    day: 2,
  },
  {
    name: "Data Science Bootcamp",
    description: "Intensive workshop on data analysis, visualization, and machine learning fundamentals.",
    category: EventCategory.Workshop,
    date: "March 5, 2025",
    time: "9:00 AM - 5:00 PM",
    location: "Data Lab",
    capacity: 50,
    fee: 150,
    day: 2,
  },
  {
    name: "UI/UX Design Sprint",
    description: "Learn design thinking and create stunning user interfaces. Figma and prototyping workshop.",
    category: EventCategory.Workshop,
    date: "March 5, 2025",
    time: "10:00 AM - 4:00 PM",
    location: "Design Studio",
    capacity: 40,
    fee: 100,
    day: 2,
  },
  {
    name: "Case Study Competition",
    description: "Analyze real business problems and present innovative solutions. MBA-style case cracking.",
    category: EventCategory.Academic,
    date: "March 5, 2025",
    time: "1:00 PM - 5:00 PM",
    location: "Business School Hall",
    capacity: 100,
    fee: 0,
    day: 2,
  },
  {
    name: "Science Quiz Bowl",
    description: "Test your knowledge in physics, chemistry, biology, and mathematics. Team-based quiz competition.",
    category: EventCategory.Academic,
    date: "March 5, 2025",
    time: "2:00 PM - 5:00 PM",
    location: "Science Block Auditorium",
    capacity: 120,
    fee: 0,
    day: 2,
  },
]

async function main() {
  console.log("Adding 10 new events to the database...")

  for (const event of newEvents) {
    try {
      const created = await prisma.event.create({
        data: event,
      })
      console.log(`✓ Created event: ${created.name} (ID: ${created.id})`)
    } catch (error) {
      console.error(`✗ Failed to create event: ${event.name}`, error)
    }
  }

  const totalEvents = await prisma.event.count()
  console.log(`\n✓ Successfully added 10 events! Total events in database: ${totalEvents}`)
}

main()
  .catch((e) => {
    console.error("Error adding events:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
