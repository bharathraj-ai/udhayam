export type EventData = {
    name: string
    time?: string
    coordinator?: string
    contact?: string
}

export const day1Events: EventData[] = [
    { name: 'Inauguration', time: '9:00 AM - 10:00 AM', coordinator: 'John Doe', contact: '+91 98765 43210' },
    { name: 'Tech Quiz', time: '10:30 AM - 12:00 PM', coordinator: 'Jane Smith', contact: '+91 98765 43211' },
    { name: 'Paper Presentation', time: '12:30 PM - 2:00 PM', coordinator: 'Mike Johnson', contact: '+91 98765 43212' },
    { name: 'Coding Contest', time: '2:30 PM - 4:00 PM', coordinator: 'Sarah Williams', contact: '+91 98765 43213' },
    { name: 'Debugging Challenge', time: '4:30 PM - 5:30 PM', coordinator: 'David Brown', contact: '+91 98765 43214' },
    { name: 'Web Development', time: '6:00 PM - 7:30 PM', coordinator: 'Emily Davis', contact: '+91 98765 43215' },
    { name: 'UI/UX Design', time: '8:00 PM - 9:00 PM', coordinator: 'Chris Wilson', contact: '+91 98765 43216' },
    { name: 'App Development', time: '9:30 PM - 11:00 PM', coordinator: 'Lisa Anderson', contact: '+91 98765 43217' },
    { name: 'Hackathon', time: '11:30 PM - 2:00 AM', coordinator: 'Robert Taylor', contact: '+91 98765 43218' },
    { name: 'Project Expo', time: '2:30 AM - 4:00 AM', coordinator: 'Maria Garcia', contact: '+91 98765 43219' }
]

export const day2Events: EventData[] = [
    { name: 'Inauguration', coordinator: 'Alex Thompson', contact: '+91 98765 43220' },
    { name: 'Treasure Hunt', coordinator: 'Sophia Lee', contact: '+91 98765 43221' },
    { name: 'Photography Contest', coordinator: 'James Martinez', contact: '+91 98765 43222' },
    { name: 'Short Film', coordinator: 'Olivia White', contact: '+91 98765 43223' },
    { name: 'Dance Battle', coordinator: 'William Harris', contact: '+91 98765 43224' },
    { name: 'Singing Competition', coordinator: 'Ava Clark', contact: '+91 98765 43225' },
    { name: 'Debate', coordinator: 'Noah Lewis', contact: '+91 98765 43226' },
    { name: 'Drama', coordinator: 'Isabella Walker', contact: '+91 98765 43227' },
    { name: 'Fashion Show', coordinator: 'Ethan Hall', contact: '+91 98765 43228' },
    { name: 'DJ Night / Cultural Night', coordinator: 'Mia Allen', contact: '+91 98765 43229' }
]
