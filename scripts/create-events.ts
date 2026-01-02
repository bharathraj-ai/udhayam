import { PrismaClient, EventCategory, ParticipationType, EventStatus, PageLayout } from "@prisma/client"

const prisma = new PrismaClient()

async function createEvents() {
  try {
    // Create first event
    const event1 = await prisma.event.create({
      data: {
        name: "Tech Innovation Challenge",
        category: EventCategory.Technical,
        date: "2025-12-20",
        time: "10:00 AM",
        location: "Main Auditorium",
        description: "A technical innovation challenge where participants showcase their innovative projects and solutions.",
        image: "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        fee: 1,
        capacity: 100,
        participants: 0,
        participationType: ParticipationType.Solo,
        status: EventStatus.Scheduled,
        rules: [],
        schedule: [],
        heroImage: "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        pageLayout: PageLayout.default,
        primaryColor: "#2563eb",
        secondaryColor: "#7c3aed",
        customSections: [],
        showStats: true,
        showRules: true,
        showSchedule: true,
        ctaText: "Register Now",
        ctaButtonColor: "#2563eb",
        isFeatured: false,
        isDeleted: false,
      },
    })

    console.log("✅ Event 1 created:", event1.name, "- ID:", event1.id)

    // Create second event
    const event2 = await prisma.event.create({
      data: {
        name: "Cultural Fest Extravaganza",
        category: EventCategory.Cultural,
        date: "2025-12-22",
        time: "2:00 PM",
        location: "Cultural Hall",
        description: "A vibrant cultural festival featuring music, dance, and art performances from various regions.",
        image: "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        fee: 1,
        capacity: 150,
        participants: 0,
        participationType: ParticipationType.Solo,
        status: EventStatus.Scheduled,
        rules: [],
        schedule: [],
        heroImage: "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg",
        pageLayout: PageLayout.default,
        primaryColor: "#2563eb",
        secondaryColor: "#7c3aed",
        customSections: [],
        showStats: true,
        showRules: true,
        showSchedule: true,
        ctaText: "Register Now",
        ctaButtonColor: "#2563eb",
        isFeatured: false,
        isDeleted: false,
      },
    })

    console.log("✅ Event 2 created:", event2.name, "- ID:", event2.id)
    console.log("\n🎉 Both events created successfully with ₹1 fee!")
  } catch (error) {
    console.error("❌ Error creating events:", error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

createEvents()






