import prisma from '../lib/prisma'
import { EventCategory, ParticipationType } from '@prisma/client'

const events = [
    // Technical Events - Day 1
    {
        name: "Code Sprint",
        description: "A high-intensity coding competition where participants solve algorithmic challenges within a time limit. Test your problem-solving skills and compete for prizes.",
        category: "Technical",
        date: "March 2, 2025",
        time: "9:00 AM - 12:00 PM",
        location: "Computer Lab A",
        capacity: 100,
        fee: 0,
        day: 1,
    },
    {
        name: "Web Wizardry",
        description: "Design and develop a fully functional website within 3 hours. Showcase your frontend and backend skills in this web development hackathon.",
        category: "Technical",
        date: "March 2, 2025",
        time: "10:00 AM - 1:00 PM",
        location: "IT Lab 1",
        capacity: 80,
        fee: 0,
        day: 1,
    },
    {
        name: "Circuit Master",
        description: "Design and build electronic circuits to solve real-world problems. Perfect for electronics enthusiasts and hardware hackers.",
        category: "Technical",
        date: "March 2, 2025",
        time: "11:00 AM - 2:00 PM",
        location: "Electronics Lab",
        capacity: 60,
        fee: 0,
        day: 1,
    },
    {
        name: "RoboWars",
        description: "Build and battle with your custom robots in an arena showdown. May the best bot win!",
        category: "Technical",
        date: "March 2, 2025",
        time: "2:00 PM - 5:00 PM",
        location: "Main Arena",
        capacity: 50,
        fee: 0,
        day: 1,
    },
    {
        name: "AI Challenge",
        description: "Develop machine learning models to solve complex problems. Compete with the best minds in artificial intelligence.",
        category: "Technical",
        date: "March 2, 2025",
        time: "9:30 AM - 12:30 PM",
        location: "AI Lab",
        capacity: 70,
        fee: 0,
        day: 1,
    },

    // Technical Events - Day 2
    {
        name: "Hackathon Finale",
        description: "24-hour hackathon finale where teams present their innovative solutions. Build something amazing and win big!",
        category: "Technical",
        date: "March 3, 2025",
        time: "9:00 AM - 6:00 PM",
        location: "Innovation Hub",
        capacity: 120,
        fee: 0,
        day: 2,
    },
    {
        name: "Tech Quiz",
        description: "Test your knowledge across various technology domains. From programming to emerging tech trends.",
        category: "Technical",
        date: "March 3, 2025",
        time: "10:00 AM - 12:00 PM",
        location: "Auditorium B",
        capacity: 150,
        fee: 0,
        day: 2,
    },
    {
        name: "IoT Innovation",
        description: "Create Internet of Things solutions for smart living. Connect devices and build the future.",
        category: "Technical",
        date: "March 3, 2025",
        time: "1:00 PM - 4:00 PM",
        location: "IoT Lab",
        capacity: 60,
        fee: 0,
        day: 2,
    },
    {
        name: "CAD Design Challenge",
        description: "Design complex mechanical parts using CAD software. Precision and creativity combined.",
        category: "Technical",
        date: "March 3, 2025",
        time: "11:00 AM - 2:00 PM",
        location: "Design Studio",
        capacity: 50,
        fee: 0,
        day: 2,
    },
    {
        name: "Cybersecurity CTF",
        description: "Capture The Flag competition testing your hacking and security skills. Break codes, find vulnerabilities.",
        category: "Technical",
        date: "March 3, 2025",
        time: "2:00 PM - 5:00 PM",
        location: "Security Lab",
        capacity: 80,
        fee: 0,
        day: 2,
    },

    // Cultural Events - Day 1
    {
        name: "Battle of Bands",
        description: "Rock the stage with your band! Compete against the best musical talents and win amazing prizes.",
        category: "Cultural",
        date: "March 2, 2025",
        time: "4:00 PM - 7:00 PM",
        location: "Open Air Theatre",
        capacity: 500,
        fee: 0,
        day: 1,
    },
    {
        name: "Dance Revolution",
        description: "Showcase your dance moves in various styles - hip hop, contemporary, classical, and more!",
        category: "Cultural",
        date: "March 2, 2025",
        time: "3:00 PM - 6:00 PM",
        location: "Main Stage",
        capacity: 400,
        fee: 0,
        day: 1,
    },
    {
        name: "Fashion Show",
        description: "Walk the ramp and display stunning fashion designs. Creativity meets style on the runway.",
        category: "Cultural",
        date: "March 2, 2025",
        time: "6:00 PM - 8:00 PM",
        location: "Grand Hall",
        capacity: 300,
        fee: 0,
        day: 1,
    },
    {
        name: "Stand-Up Comedy Night",
        description: "Laugh out loud with talented comedians. Open mic for aspiring stand-up artists.",
        category: "Cultural",
        date: "March 2, 2025",
        time: "7:00 PM - 9:00 PM",
        location: "Comedy Club",
        capacity: 200,
        fee: 0,
        day: 1,
    },
    {
        name: "Art Exhibition",
        description: "Display your artistic creations - paintings, sculptures, digital art, and more. Celebrate creativity!",
        category: "Cultural",
        date: "March 2, 2025",
        time: "10:00 AM - 6:00 PM",
        location: "Art Gallery",
        capacity: 250,
        fee: 0,
        day: 1,
    },

    // Cultural Events - Day 2
    {
        name: "Drama Competition",
        description: "Perform theatrical plays and skits. Showcase your acting prowess and storytelling skills.",
        category: "Cultural",
        date: "March 3, 2025",
        time: "2:00 PM - 5:00 PM",
        location: "Theatre Hall",
        capacity: 350,
        fee: 0,
        day: 2,
    },
    {
        name: "Classical Music Concert",
        description: "Experience the beauty of classical music. Vocal and instrumental performances by talented artists.",
        category: "Cultural",
        date: "March 3, 2025",
        time: "5:00 PM - 7:00 PM",
        location: "Music Auditorium",
        capacity: 300,
        fee: 0,
        day: 2,
    },
    {
        name: "Photography Contest",
        description: "Capture moments and tell stories through your lens. Submit your best shots and win prizes.",
        category: "Cultural",
        date: "March 3, 2025",
        time: "10:00 AM - 4:00 PM",
        location: "Photo Gallery",
        capacity: 150,
        fee: 0,
        day: 2,
    },
    {
        name: "Poetry Slam",
        description: "Express yourself through powerful poetry. Spoken word performances that move hearts.",
        category: "Cultural",
        date: "March 3, 2025",
        time: "3:00 PM - 5:00 PM",
        location: "Literary Corner",
        capacity: 100,
        fee: 0,
        day: 2,
    },
    {
        name: "Cultural Fusion Night",
        description: "Celebrate diversity with performances from different cultures. Music, dance, and traditions unite!",
        category: "Cultural",
        date: "March 3, 2025",
        time: "7:00 PM - 10:00 PM",
        location: "Main Stage",
        capacity: 600,
        fee: 0,
        day: 2,
    },

    // Sports Events
    {
        name: "Cricket Tournament",
        description: "Inter-college cricket championship. Form your team and compete for the trophy!",
        category: "Sports",
        date: "March 2, 2025",
        time: "8:00 AM - 6:00 PM",
        location: "Cricket Ground",
        capacity: 200,
        fee: 50,
        day: 1,
        participationType: "Team",
        minTeamMembers: 11,
        maxTeamMembers: 15,
    },
    {
        name: "Basketball 3v3",
        description: "Fast-paced 3-on-3 basketball tournament. Show your skills on the court!",
        category: "Sports",
        date: "March 2, 2025",
        time: "9:00 AM - 3:00 PM",
        location: "Basketball Court",
        capacity: 80,
        fee: 30,
        day: 1,
        participationType: "Team",
        minTeamMembers: 3,
        maxTeamMembers: 4,
    },
    {
        name: "Marathon Run",
        description: "5K and 10K marathon for fitness enthusiasts. Run for health, run for glory!",
        category: "Sports",
        date: "March 3, 2025",
        time: "6:00 AM - 9:00 AM",
        location: "Campus Track",
        capacity: 300,
        fee: 20,
        day: 2,
    },
    {
        name: "Badminton Championship",
        description: "Singles and doubles badminton tournament. Smash your way to victory!",
        category: "Sports",
        date: "March 3, 2025",
        time: "10:00 AM - 4:00 PM",
        location: "Indoor Stadium",
        capacity: 100,
        fee: 40,
        day: 2,
    },

    // Academic/Workshop Events
    {
        name: "Startup Pitch Competition",
        description: "Present your startup ideas to investors and industry experts. Turn your vision into reality!",
        category: "Academic",
        date: "March 2, 2025",
        time: "1:00 PM - 4:00 PM",
        location: "Entrepreneurship Cell",
        capacity: 80,
        fee: 0,
        day: 1,
    },
    {
        name: "Research Paper Presentation",
        description: "Present your research findings to academic peers. Share knowledge and get feedback.",
        category: "Academic",
        date: "March 2, 2025",
        time: "10:00 AM - 1:00 PM",
        location: "Conference Hall",
        capacity: 120,
        fee: 0,
        day: 1,
    },
    {
        name: "Blockchain Workshop",
        description: "Learn about blockchain technology and cryptocurrency. Hands-on session with industry experts.",
        category: "Workshop",
        date: "March 3, 2025",
        time: "10:00 AM - 1:00 PM",
        location: "Workshop Hall A",
        capacity: 60,
        fee: 100,
        day: 2,
    },
    {
        name: "Digital Marketing Masterclass",
        description: "Master the art of digital marketing. SEO, social media, content strategy, and more!",
        category: "Workshop",
        date: "March 3, 2025",
        time: "2:00 PM - 5:00 PM",
        location: "Workshop Hall B",
        capacity: 70,
        fee: 80,
        day: 2,
    },
    {
        name: "Debate Championship",
        description: "Engage in intellectual debates on contemporary topics. Sharpen your argumentation skills.",
        category: "Academic",
        date: "March 2, 2025",
        time: "2:00 PM - 5:00 PM",
        location: "Debate Hall",
        capacity: 100,
        fee: 0,
        day: 1,
    },
]

async function main() {
    console.log("🚀 Starting to restore events...\n")

    let successCount = 0
    let failCount = 0

    for (const event of events) {
        try {
            const created = await prisma.event.create({
                data: {
                    ...event,
                    category: event.category as EventCategory,
                    participationType: event.participationType ? event.participationType as ParticipationType : undefined
                },
            })
            console.log(`✅ Created: ${created.name}`)
            successCount++
        } catch (error: any) {
            console.error(`❌ Failed: ${event.name}`)
            console.error(`   Error: ${error.message}\n`)
            failCount++
        }
    }

    console.log(`\n📊 Results:`)
    console.log(`   ✅ Successfully restored: ${successCount} events`)
    console.log(`   ❌ Failed: ${failCount} events`)
    console.log(`\n🎉 Event restoration complete!`)
}

main()
    .catch((e) => {
        console.error("❌ Fatal error:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
