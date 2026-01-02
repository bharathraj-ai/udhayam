
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
})

async function testLoginQuery() {
    console.log("Testing connection with Prisma...");
    try {
        // Mimic the exact query from route.ts
        const email = "test@example.com"; // Dummy email
        console.log(`Attempting to find user: ${email}`);

        const start = Date.now();
        const user = await prisma.user.findUnique({
            where: { email },
        });
        const duration = Date.now() - start;

        console.log(`Query successful in ${duration}ms`);
        console.log("User result:", user);

    } catch (error: any) {
        console.error("Query FAILED:");
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

testLoginQuery();
