import prisma from '../lib/prisma'

async function checkEvents() {
    try {
        const eventCount = await prisma.event.count()
        const events = await prisma.event.findMany({
            select: {
                id: true,
                name: true,
                category: true,
                day: true,
            },
            orderBy: { id: 'asc' }
        })

        console.log(`\n📊 Total Events in Database: ${eventCount}\n`)

        if (eventCount > 0) {
            console.log('Events List:')
            events.forEach((event, index) => {
                console.log(`${index + 1}. ${event.name} (${event.category}, Day ${event.day || 'N/A'})`)
            })
        } else {
            console.log('❌ No events found in database!')
        }

    } catch (error) {
        console.error('Error:', error)
    } finally {
        await prisma.$disconnect()
    }
}

checkEvents()
