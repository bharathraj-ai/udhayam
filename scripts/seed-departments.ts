import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const departments = [
    { name: "Computer Science and Engineering", code: "CSE" },
    { name: "Electronics and Communication Engineering", code: "ECE" },
    { name: "Electrical and Electronics Engineering", code: "EEE" },
    { name: "Mechanical Engineering", code: "MECH" },
    { name: "Civil Engineering", code: "CIVIL" },
    { name: "Information Technology", code: "IT" },
    { name: "Artificial Intelligence and Data Science", code: "AI&DS" },
    { name: "Computer Science and Business Systems", code: "CSBS" },
    { name: "Biomedical Engineering", code: "BME" },
    { name: "Food Technology", code: "FT" },
    { name: "Master of Business Administration", code: "MBA" },
    { name: "Master of Computer Applications", code: "MCA" },
    { name: "Science and Humanities", code: "S&H" },
]

async function main() {
    console.log("Start seeding departments...")

    for (const dept of departments) {
        const existing = await prisma.department.findUnique({
            where: { code: dept.code },
        })

        if (!existing) {
            await prisma.department.create({
                data: {
                    name: dept.name,
                    code: dept.code,
                    uniqueId: `DEPT-${dept.code}`,
                    description: `The Department of ${dept.name} at UDHAYAM 2k26.`,
                    status: "active",
                },
            })
            console.log(`Created department: ${dept.code}`)
        } else {
            console.log(`Department already exists: ${dept.code}`)
        }
    }

    console.log("Seeding finished.")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
