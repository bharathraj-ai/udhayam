import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting seed...")

  // Hash password for all users
  const hashedPassword = await bcrypt.hash("Password123!", 10)

  // Create Super Admin (1 user)
  const superAdmin = {
    email: "superadmin@udhayam.com",
    googleId: "jwt-superadmin@udhayam.com", // Unique placeholder for JWT user
    password: hashedPassword,
    role: "superadmin" as const,
    displayName: "Rajesh Kumar",
    fullName: "Rajesh Kumar",
    mobile: "+91 9876543210",
    isOnboarded: true,
  }

  // Create Admin (1 user)
  const admin = {
    email: "admin@udhayam.com",
    googleId: "jwt-admin@udhayam.com", // Unique placeholder for JWT user
    password: hashedPassword,
    role: "admin" as const,
    displayName: "Neha Gupta",
    fullName: "Neha Gupta",
    mobile: "+91 9876543211",
    isOnboarded: true,
  }

  // Create Department Admin (1 user)
  const departmentAdmin = {
    email: "deptadmin@udhayam.com",
    googleId: "jwt-deptadmin@udhayam.com", // Unique placeholder for JWT user
    password: hashedPassword,
    role: "department_admin" as const,
    displayName: "Karan Malhotra",
    fullName: "Karan Malhotra",
    department: "Technical",
    mobile: "+91 9876543212",
    isOnboarded: true,
  }

  // Create Coordinator (1 user)
  const coordinator = {
    email: "coordinator@udhayam.com",
    googleId: "jwt-coordinator@udhayam.com", // Unique placeholder for JWT user
    password: hashedPassword,
    role: "coordinator" as const,
    displayName: "Siddharth Rao",
    fullName: "Siddharth Rao",
    department: "Technical",
    mobile: "+91 9876543213",
    isOnboarded: true,
  }

  // Create Student User (1 user)
  const student = {
    email: "student@example.com",
    googleId: "jwt-student@example.com", // Unique placeholder for JWT user
    password: hashedPassword,
    role: "student_user" as const,
    displayName: "Ananya Das",
    fullName: "Ananya Das",
    collegeName: "ABC College",
    collegeCode: "ABC001",
    department: "Computer Science",
    year: "3rd Year",
    mobile: "+91 9876543214",
    isOnboarded: true,
  }

  // Create all users
  console.log("Creating Super Admin...")
  await prisma.user.upsert({
    where: { email: superAdmin.email },
    update: superAdmin,
    create: superAdmin,
  })

  console.log("Creating Admin...")
  await prisma.user.upsert({
    where: { email: admin.email },
    update: admin,
    create: admin,
  })

  console.log("Creating Department Admin...")
  await prisma.user.upsert({
    where: { email: departmentAdmin.email },
    update: departmentAdmin,
    create: departmentAdmin,
  })

  console.log("Creating Coordinator...")
  await prisma.user.upsert({
    where: { email: coordinator.email },
    update: coordinator,
    create: coordinator,
  })


  console.log("Creating Student User...")
  await prisma.user.upsert({
    where: { email: student.email },
    update: student,
    create: student,
  })

  // Create Events
  console.log("Creating Events...")
  const eventCategories = ["Technical", "Cultural", "Sports", "Academic", "Workshop"] as const
  const participationTypes = ["Solo", "Team"] as const

  const eventsData = []

  // Delete existing events to clean up potentially bad data
  console.log("Cleaning up old events...")
  await prisma.event.deleteMany({
    where: {
      name: { startsWith: "Day" }
    }
  })

  // Generate 20 events for Day 1
  for (let i = 1; i <= 20; i++) {
    // Generate valid times: start at 9 AM
    // i=1 -> 9:00
    // i=2 -> 10:00
    // i=13 -> 9:00 (loop)
    // 9 + (i-1) = 9, 10, 11, 12, 13, 14...
    // Let's just do sequential hours from 9 AM to 8 PM
    const startHour24 = 9 + Math.floor((i - 1) / 2); // 2 events per hour approx
    const endHour24 = startHour24 + 1;

    const formatTime = (h: number) => {
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h > 12 ? h - 12 : (h === 0 || h === 24 ? 12 : h);
      return `${h12}:00 ${period}`;
    }

    eventsData.push({
      name: `Day 1 Event ${i}`,
      category: eventCategories[i % eventCategories.length],
      date: "2024-03-15",
      time: `${formatTime(startHour24)} - ${formatTime(endHour24)}`,
      description: `This is a description for Day 1 Event ${i}. It is a very interesting event.`,
      fee: (i * 50) % 500,
      capacity: 50 + i * 5,
      participationType: participationTypes[i % participationTypes.length],
      minTeamMembers: participationTypes[i % participationTypes.length] === "Team" ? 2 : null,
      maxTeamMembers: participationTypes[i % participationTypes.length] === "Team" ? 4 : null,
      status: "Scheduled" as const,
      day: 1,
      createdBy: 1,
    })
  }

  // Generate 20 events for Day 2
  for (let i = 1; i <= 20; i++) {
    const startHour24 = 9 + Math.floor((i - 1) / 2);
    const endHour24 = startHour24 + 1;

    const formatTime = (h: number) => {
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h > 12 ? h - 12 : (h === 0 || h === 24 ? 12 : h);
      return `${h12}:00 ${period}`;
    }

    eventsData.push({
      name: `Day 2 Event ${i}`,
      category: eventCategories[i % eventCategories.length],
      date: "2024-03-16",
      time: `${formatTime(startHour24)} - ${formatTime(endHour24)}`,
      description: `This is a description for Day 2 Event ${i}. It is a very interesting event.`,
      fee: (i * 60) % 600,
      capacity: 60 + i * 5,
      participationType: participationTypes[i % participationTypes.length],
      minTeamMembers: participationTypes[i % participationTypes.length] === "Team" ? 2 : null,
      maxTeamMembers: participationTypes[i % participationTypes.length] === "Team" ? 5 : null,
      status: "Scheduled" as const,
      day: 2,
      createdBy: 1,
    })
  }

  for (const event of eventsData) {
    // We use name as unique identifier for seeding idempotency here, ensuring we don't duplicate if run again
    // Since name isn't unique in schema, we check first. 
    // Ideally we should have a unique code, but for seed:
    const existing = await prisma.event.findFirst({
      where: { name: event.name, day: event.day }
    })

    if (!existing) {
      await prisma.event.create({
        data: event
      })
    }
  }

  console.log("✅ Seed completed successfully!")
  console.log("\n📋 User Credentials:")
  console.log("=".repeat(50))
  console.log("\n🔴 SUPER ADMIN:")
  console.log(`   ${superAdmin.email} / Password123!`)
  console.log("\n🟣 ADMIN:")
  console.log(`   ${admin.email} / Password123!`)
  console.log("\n🔵 DEPARTMENT ADMIN:")
  console.log(`   ${departmentAdmin.email} / Password123!`)
  console.log("\n🟢 COORDINATOR:")
  console.log(`   ${coordinator.email} / Password123!`)
  console.log("\n🟡 STUDENT USER:")
  console.log(`   ${student.email} / Password123!`)
  console.log("\n" + "=".repeat(50))
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })


