import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"
import { UserRole } from "@prisma/client"

const users = [
  { email: "superadmin@udhayam.com", password: "Password123!", role: "superadmin" as UserRole },
  { email: "admin@udhayam.com", password: "Password123!", role: "admin" as UserRole },
  { email: "deptadmin@udhayam.com", password: "Password123!", role: "department_admin" as UserRole },
  { email: "coordinator@udhayam.com", password: "Password123!", role: "coordinator" as UserRole },
]

async function main() {
  for (const user of users) {
    const existing = await prisma.user.findUnique({ where: { email: user.email } })
    if (existing) {
      console.log(`Skipped (exists): ${user.email}`)
      continue
    }
    const hashed = await bcrypt.hash(user.password, 10)
    await prisma.user.create({
      data: {
        email: user.email,
        password: hashed,
        role: user.role,
        isOnboarded: true,
        displayName: user.email.split("@")[0],
      },
    })
    console.log(`Created: ${user.email}`)
  }
}

main()
  .catch((err) => {
    console.error("Seed failed", err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

