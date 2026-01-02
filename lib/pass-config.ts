import { PassType, PassDuration, EventCategory } from "@prisma/client"

export interface PassPrice {
  passType: PassType
  category: EventCategory
  duration: PassDuration
  price: number
}

// Default pass prices - can be overridden via admin panel or database
export const DEFAULT_PASS_PRICES: PassPrice[] = [
  // Technical Passes
  { passType: "Silver", category: "Technical", duration: "OneDay", price: 100 },
  { passType: "Gold", category: "Technical", duration: "TwoDay", price: 180 },
  // Cultural Passes
  { passType: "Silver", category: "Cultural", duration: "OneDay", price: 100 },
  { passType: "Gold", category: "Cultural", duration: "TwoDay", price: 180 },
]

export function getPassPrice(
  passType: PassType,
  category: EventCategory,
  duration: PassDuration
): number {
  const pass = DEFAULT_PASS_PRICES.find(
    (p) => p.passType === passType && p.category === category && p.duration === duration
  )
  return pass?.price || 0
}

export function getAllPassOptions(): PassPrice[] {
  return DEFAULT_PASS_PRICES
}






