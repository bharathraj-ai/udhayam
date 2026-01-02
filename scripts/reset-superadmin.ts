
import bcrypt from "bcryptjs"
import prisma from "../lib/prisma"
import { UserRole } from "@prisma/client"

async function main() {
    const email = "superadmin@udhayam.com"
    const password = "Password123!"
    const hashed = await bcrypt.hash(password, 10)

    console.log(`Resetting superadmin credentials for ${email}...`)

    await prisma.user.upsert({
        where: { email },
        update: {
            password: hashed,
            role: "superadmin" as UserRole,
            isOnboarded: true,
        },
        create: {
            email,
            password: hashed,
            role: "superadmin",
            isOnboarded: true,
            displayName: "Super Admin",
        },
    })

    console.log(`✅ Superadmin credentials updated/created.`)
    console.log(`Email: ${email}`)
    console.log(`Password: ${password}`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
