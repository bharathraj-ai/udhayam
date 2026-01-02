
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    const users = await prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10
    })

    console.log("--- USERS START ---")
    for (const user of users) {
        console.log(`${user.email} | ${user.role}`)
    }
    console.log("--- USERS END ---")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
