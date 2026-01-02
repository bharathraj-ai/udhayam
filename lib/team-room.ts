import prisma from "@/lib/prisma"

/**
 * Characters used for generating room codes
 * Excludes ambiguous characters (0, O, I, l, 1) for better readability
 */
const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const ROOM_CODE_LENGTH = 8

/**
 * Generates a random alphanumeric room code
 * @returns A random 8-character alphanumeric string
 */
export function generateRoomCodeString(): string {
  let code = ""
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    const randomIndex = Math.floor(Math.random() * ROOM_CODE_CHARS.length)
    code += ROOM_CODE_CHARS[randomIndex]
  }
  return code
}

/**
 * Generates a unique room code by checking against existing codes in the database
 * Requirement 3.4: Generate unique alphanumeric room codes (8 characters)
 * @param maxAttempts Maximum number of attempts to generate a unique code
 * @returns A unique room code string
 * @throws Error if unable to generate a unique code after max attempts
 */
export async function generateUniqueRoomCode(maxAttempts: number = 10): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateRoomCodeString()
    
    // Check if code already exists in database
    const existing = await prisma.teamRoom.findUnique({
      where: { roomCode: code },
      select: { id: true },
    })
    
    if (!existing) {
      return code
    }
  }
  
  throw new Error("Unable to generate unique room code after maximum attempts")
}

/**
 * Generates an invitation link for a team room
 * @param roomCode The room code to include in the link
 * @param baseUrl Optional base URL (defaults to environment variable or localhost)
 * @returns Full invitation URL
 */
export function generateInviteLink(roomCode: string, baseUrl?: string): string {
  const base = baseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  return `${base}/join/${roomCode}`
}
