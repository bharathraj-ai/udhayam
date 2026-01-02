export const getRouteCoordinates = (index: number, total: number, height: number = 1000, isMobile: boolean = false) => {
    // Desktop: Center (500), Mobile: Left side (50)
    const x = isMobile ? 50 : 500

    // Distribute points along the full height
    // Start with some padding at top (e.g. 100px) and end (e.g. 100px)
    const effectiveHeight = height - 200
    const progress = index / (total - 1 || 1)

    const y = 100 + (progress * effectiveHeight)

    return { x, y }
}

export const getEventCoordinates = (index: number, total: number, height: number = 1000, isMobile: boolean = false) => {
    const { x, y } = getRouteCoordinates(index, total, height, isMobile)

    let eventX: number
    let isLeft: boolean

    if (isMobile) {
        // Mobile: Always to the right of the line
        eventX = x + 80 // Line at 50, Event Center at 130
        isLeft = false // Always on right
    } else {
        // Desktop: Alternating
        isLeft = index % 2 !== 0
        const offsetDistance = 300
        eventX = isLeft ? x - offsetDistance : x + offsetDistance
    }

    return { x: eventX, y, isLeft }
}
