import { PassType, PassDuration, EventCategory } from "@prisma/client"
import prisma from "@/lib/prisma"

export interface PassValidationResult {
  valid: boolean
  reason?: string
  passId?: number
}

/**
 * Validates if a user has a valid pass for an event
 * @param userId - User ID
 * @param eventId - Event ID
 * @returns Validation result with pass information
 */
export async function validatePassForEvent(
  userId: number,
  eventId: number
): Promise<PassValidationResult> {
  try {
    // Fetch the event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        category: true,
        day: true,
        date: true,
      },
    })

    if (!event) {
      return {
        valid: false,
        reason: "Event not found",
      }
    }

    // Only Technical and Cultural events require passes
    if (event.category !== "Technical" && event.category !== "Cultural") {
      return {
        valid: true, // No pass required for other categories
        reason: "No pass required for this event category",
      }
    }

    if (!event.day) {
      return {
        valid: false,
        reason: "Event day is not set",
      }
    }

    // Get current date to check pass validity
    const now = new Date()

    // Fetch user's active passes for this category
    const passes = await prisma.pass.findMany({
      where: {
        userId,
        category: event.category,
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      orderBy: { validUntil: "desc" },
    })

    if (passes.length === 0) {
      return {
        valid: false,
        reason: `You need a ${event.category} pass to register for this event`,
      }
    }

    // Check if any pass covers the event's day
    for (const pass of passes) {
      // Gold passes (TwoDay) cover both Day 1 and Day 2
      if (pass.duration === "TwoDay") {
        return {
          valid: true,
          passId: pass.id,
        }
      }

      // Silver passes (OneDay) need to match the event day
      // We need to check if the pass is valid for the specific day
      // For now, we'll check if the pass covers the event date
      if (pass.duration === "OneDay") {
        // Check if event date falls within pass validity period
        const eventDate = new Date(event.date)
        if (eventDate >= pass.validFrom && eventDate <= pass.validUntil) {
          return {
            valid: true,
            passId: pass.id,
          }
        }
      }
    }

    return {
      valid: false,
      reason: `You need a ${event.category} pass for Day ${event.day} to register for this event`,
    }
  } catch (error: any) {
    console.error("Error validating pass:", error)
    return {
      valid: false,
      reason: "Error validating pass",
    }
  }
}

/**
 * Calculates validFrom and validUntil dates for a pass based on duration
 * @param duration - Pass duration (OneDay or TwoDay)
 * @param festStartDate - Start date of the fest (defaults to today)
 * @returns Object with validFrom and validUntil dates
 */
export function calculatePassValidity(
  duration: PassDuration,
  festStartDate?: Date
): { validFrom: Date; validUntil: Date } {
  const start = festStartDate || new Date()
  const validFrom = new Date(start)
  validFrom.setHours(0, 0, 0, 0)

  const validUntil = new Date(validFrom)
  if (duration === "TwoDay") {
    validUntil.setDate(validUntil.getDate() + 1) // Two days
  }
  // For OneDay, validUntil is the same day (end of day)
  validUntil.setHours(23, 59, 59, 999)

  return { validFrom, validUntil }
}






