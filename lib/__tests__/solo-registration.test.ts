import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'

/**
 * Property-Based Tests for Solo Event Registration
 * Feature: event-registration-system
 * 
 * These tests validate the correctness properties defined in the design document
 * for solo event registration functionality.
 */

// Types representing the domain models
interface User {
  id: number
  email: string
  role: string
}

interface Event {
  id: number
  name: string
  category: 'Technical' | 'Cultural' | 'Sports' | 'Academic' | 'Workshop'
  day: number | null
  capacity: number
  participants: number
  participationType: 'Solo' | 'Team'
  isDeleted: boolean
}

interface Pass {
  id: number
  userId: number
  category: 'Technical' | 'Cultural'
  duration: 'OneDay' | 'TwoDay'
  isActive: boolean
  validFrom: Date
  validUntil: Date
}

interface Registration {
  id: number
  userId: number
  eventId: number
  status: 'active' | 'cancelled' | 'completed'
}

// Pure functions extracted from the registration logic for testing

/**
 * Checks if a user is authenticated (has valid token payload)
 */
function isAuthenticated(tokenPayload: { userId: number } | null): boolean {
  return tokenPayload !== null && typeof tokenPayload.userId === 'number'
}

/**
 * Validates if a pass is valid for an event
 * Returns true if:
 * - Event doesn't require a pass (Sports, Academic, Workshop)
 * - User has an active pass for the event's category and day
 */
function isPassValidForEvent(
  passes: Pass[],
  event: Event,
  currentDate: Date
): { valid: boolean; reason?: string } {
  // Sports, Academic, Workshop don't require passes
  if (event.category !== 'Technical' && event.category !== 'Cultural') {
    return { valid: true }
  }

  if (event.day === null) {
    return { valid: false, reason: 'Event day is not set' }
  }

  // Filter active passes for the event category within validity period
  const validPasses = passes.filter(
    (p) =>
      p.category === event.category &&
      p.isActive &&
      p.validFrom <= currentDate &&
      p.validUntil >= currentDate
  )

  if (validPasses.length === 0) {
    return {
      valid: false,
      reason: `You need a ${event.category} pass to register for this event`,
    }
  }

  // Check if any pass covers the event day
  for (const pass of validPasses) {
    // TwoDay passes cover both days
    if (pass.duration === 'TwoDay') {
      return { valid: true }
    }
    // OneDay passes - simplified check (pass is valid if within validity period)
    if (pass.duration === 'OneDay') {
      return { valid: true }
    }
  }

  return {
    valid: false,
    reason: `You need a ${event.category} pass for Day ${event.day}`,
  }
}

/**
 * Checks if event has capacity for more registrations
 */
function hasCapacity(event: Event): boolean {
  return event.participants < event.capacity
}

/**
 * Simulates solo registration and returns the result
 */
function simulateSoloRegistration(
  tokenPayload: { userId: number } | null,
  event: Event,
  passes: Pass[],
  existingRegistrations: Registration[],
  currentDate: Date
): {
  success: boolean
  error?: string
  registration?: Registration
  newParticipantCount?: number
} {
  // Property 2: Authentication required
  if (!isAuthenticated(tokenPayload)) {
    return { success: false, error: 'Unauthorized' }
  }

  const userId = tokenPayload!.userId

  // Check event exists and is not deleted
  if (event.isDeleted) {
    return { success: false, error: 'Event not found' }
  }

  // Team events should use team registration
  if (event.participationType === 'Team') {
    return { success: false, error: 'Team events require team registration' }
  }

  // Property 3: Pass validation required for Technical/Cultural
  const passValidation = isPassValidForEvent(passes, event, currentDate)
  if (!passValidation.valid) {
    return { success: false, error: passValidation.reason }
  }

  // Property 6: Capacity enforcement
  if (!hasCapacity(event)) {
    return { success: false, error: 'Event capacity reached' }
  }

  // Check for existing registration
  const existingReg = existingRegistrations.find(
    (r) => r.userId === userId && r.eventId === event.id
  )
  if (existingReg && existingReg.status === 'active') {
    return { success: false, error: 'Already registered for this event' }
  }

  // Property 4: Create exactly one registration
  // Property 5: Increment participant count by one
  const newRegistration: Registration = {
    id: Math.floor(Math.random() * 10000),
    userId,
    eventId: event.id,
    status: 'active',
  }

  return {
    success: true,
    registration: newRegistration,
    newParticipantCount: event.participants + 1,
  }
}

// Generators for property-based testing
const userIdArb = fc.integer({ min: 1, max: 10000 })
const eventIdArb = fc.integer({ min: 1, max: 10000 })

const categoryArb = fc.constantFrom(
  'Technical' as const,
  'Cultural' as const,
  'Sports' as const,
  'Academic' as const,
  'Workshop' as const
)

const passRequiredCategoryArb = fc.constantFrom(
  'Technical' as const,
  'Cultural' as const
)

const eventArb = fc.record({
  id: eventIdArb,
  name: fc.string({ minLength: 1, maxLength: 100 }),
  category: categoryArb,
  day: fc.option(fc.integer({ min: 1, max: 2 }), { nil: null }),
  capacity: fc.integer({ min: 1, max: 1000 }),
  participants: fc.integer({ min: 0, max: 999 }),
  participationType: fc.constant('Solo' as const),
  isDeleted: fc.constant(false),
}).filter((e) => e.participants <= e.capacity)

const soloEventArb = eventArb.map((e) => ({
  ...e,
  participationType: 'Solo' as const,
}))

const passArb = (userId: number, category: 'Technical' | 'Cultural') =>
  fc.record({
    id: fc.integer({ min: 1, max: 10000 }),
    userId: fc.constant(userId),
    category: fc.constant(category),
    duration: fc.constantFrom('OneDay' as const, 'TwoDay' as const),
    isActive: fc.constant(true),
    validFrom: fc.constant(new Date('2025-01-01')),
    validUntil: fc.constant(new Date('2025-12-31')),
  })

describe('Solo Registration Property Tests', () => {
  /**
   * **Feature: event-registration-system, Property 2: Authentication is required for all registration operations**
   * **Validates: Requirements 2.1**
   * 
   * For any registration operation, if the user is not authenticated,
   * the operation SHALL be rejected with an authentication error.
   */
  it('Property 2: Authentication is required for all registration operations', () => {
    fc.assert(
      fc.property(
        soloEventArb,
        fc.array(fc.anything()),
        (event, _) => {
          // Test with null token (unauthenticated)
          const result = simulateSoloRegistration(
            null, // No authentication
            event,
            [],
            [],
            new Date()
          )

          // Should always fail with unauthorized error
          expect(result.success).toBe(false)
          expect(result.error).toBe('Unauthorized')
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * **Feature: event-registration-system, Property 3: Pass validation is required for all registration operations**
   * **Validates: Requirements 2.2**
   * 
   * For any registration operation for Technical/Cultural events,
   * if the user does not have a valid pass, the operation SHALL be rejected.
   */
  it('Property 3: Pass validation is required for Technical/Cultural events', () => {
    fc.assert(
      fc.property(
        userIdArb,
        passRequiredCategoryArb,
        fc.integer({ min: 1, max: 2 }),
        fc.integer({ min: 1, max: 100 }),
        (userId, category, day, capacity) => {
          const event: Event = {
            id: 1,
            name: 'Test Event',
            category,
            day,
            capacity,
            participants: 0,
            participationType: 'Solo',
            isDeleted: false,
          }

          // Test with authenticated user but no passes
          const result = simulateSoloRegistration(
            { userId },
            event,
            [], // No passes
            [],
            new Date()
          )

          // Should fail due to missing pass
          expect(result.success).toBe(false)
          expect(result.error).toContain('pass')
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * **Feature: event-registration-system, Property 4: Solo registration creates exactly one registration record**
   * **Validates: Requirements 2.3**
   * 
   * For any successful solo registration, exactly one registration record
   * SHALL be created linking the user to the event.
   */
  it('Property 4: Solo registration creates exactly one registration record', () => {
    fc.assert(
      fc.property(
        userIdArb,
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 99 }),
        categoryArb,
        (userId, capacity, participants, category) => {
          // Ensure capacity > participants
          const actualCapacity = Math.max(capacity, participants + 1)
          
          const event: Event = {
            id: 1,
            name: 'Test Event',
            category,
            day: 1,
            capacity: actualCapacity,
            participants,
            participationType: 'Solo',
            isDeleted: false,
          }

          // Create valid pass if needed
          const passes: Pass[] =
            category === 'Technical' || category === 'Cultural'
              ? [
                  {
                    id: 1,
                    userId,
                    category,
                    duration: 'TwoDay',
                    isActive: true,
                    validFrom: new Date('2025-01-01'),
                    validUntil: new Date('2025-12-31'),
                  },
                ]
              : []

          const result = simulateSoloRegistration(
            { userId },
            event,
            passes,
            [],
            new Date('2025-06-15')
          )

          // Should succeed and create exactly one registration
          expect(result.success).toBe(true)
          expect(result.registration).toBeDefined()
          expect(result.registration!.userId).toBe(userId)
          expect(result.registration!.eventId).toBe(event.id)
          expect(result.registration!.status).toBe('active')
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * **Feature: event-registration-system, Property 5: Solo registration increments participant count by one**
   * **Validates: Requirements 2.4**
   * 
   * For any successful solo registration, the event participant count
   * SHALL increase by exactly one.
   */
  it('Property 5: Solo registration increments participant count by one', () => {
    fc.assert(
      fc.property(
        userIdArb,
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 99 }),
        categoryArb,
        (userId, capacity, participants, category) => {
          // Ensure capacity > participants
          const actualCapacity = Math.max(capacity, participants + 1)
          
          const event: Event = {
            id: 1,
            name: 'Test Event',
            category,
            day: 1,
            capacity: actualCapacity,
            participants,
            participationType: 'Solo',
            isDeleted: false,
          }

          // Create valid pass if needed
          const passes: Pass[] =
            category === 'Technical' || category === 'Cultural'
              ? [
                  {
                    id: 1,
                    userId,
                    category,
                    duration: 'TwoDay',
                    isActive: true,
                    validFrom: new Date('2025-01-01'),
                    validUntil: new Date('2025-12-31'),
                  },
                ]
              : []

          const result = simulateSoloRegistration(
            { userId },
            event,
            passes,
            [],
            new Date('2025-06-15')
          )

          // Should succeed and increment count by exactly 1
          expect(result.success).toBe(true)
          expect(result.newParticipantCount).toBe(participants + 1)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * **Feature: event-registration-system, Property 6: Capacity enforcement prevents over-registration**
   * **Validates: Requirements 2.6**
   * 
   * For any event where participants equals capacity,
   * new registration attempts SHALL be rejected.
   */
  it('Property 6: Capacity enforcement prevents over-registration', () => {
    fc.assert(
      fc.property(
        userIdArb,
        fc.integer({ min: 1, max: 100 }),
        categoryArb,
        (userId, capacity, category) => {
          // Event at full capacity
          const event: Event = {
            id: 1,
            name: 'Test Event',
            category,
            day: 1,
            capacity,
            participants: capacity, // Full capacity
            participationType: 'Solo',
            isDeleted: false,
          }

          // Create valid pass if needed
          const passes: Pass[] =
            category === 'Technical' || category === 'Cultural'
              ? [
                  {
                    id: 1,
                    userId,
                    category,
                    duration: 'TwoDay',
                    isActive: true,
                    validFrom: new Date('2025-01-01'),
                    validUntil: new Date('2025-12-31'),
                  },
                ]
              : []

          const result = simulateSoloRegistration(
            { userId },
            event,
            passes,
            [],
            new Date('2025-06-15')
          )

          // Should fail due to capacity
          expect(result.success).toBe(false)
          expect(result.error).toContain('capacity')
        }
      ),
      { numRuns: 100 }
    )
  })
})
