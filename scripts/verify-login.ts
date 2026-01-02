
import bcrypt from "bcryptjs"
import prisma from "../lib/prisma"

async function main() {
    const email = "superadmin@udhayam.com"
    const password = "Password123!"

    console.log(`🔍 Verifying login for ${email}...`)

    const user = await prisma.user.findUnique({
        where: { email },
    })

    if (!user) {
        console.error("❌ User not found in database!")
        return
    }

    console.log("✅ User found:", { id: user.id, email: user.email, hasPassword: !!user.password })

    if (!user.password) {
        console.error("❌ User has no password set!")
        return
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (isMatch) {
        console.log("✅ Password verification SUCCESS!")
    } else {
        console.error("❌ Password verification FAILED!")
        console.log("Stored hash:", user.password)
        const newHash = await bcrypt.hash(password, 10)
        console.log("Expected hash example:", newHash)
    }
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect())
