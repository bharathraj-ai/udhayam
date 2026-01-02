/**
 * Generate a unique department ID in the format DEPT-XXXX
 * where XXXX is a 4-digit number with leading zeros
 */
export function generateDepartmentUniqueId(): string {
  // Generate a random 4-digit number
  const randomNum = Math.floor(1000 + Math.random() * 9000)
  return `DEPT-${randomNum.toString().padStart(4, "0")}`
}

/**
 * Validate department code format
 */
export function validateDepartmentCode(code: string): boolean {
  // Department code should be uppercase alphanumeric, 2-10 characters
  return /^[A-Z0-9]{2,10}$/.test(code)
}

/**
 * Generate a unique sub-department ID in the format SUBDEPT-XXXX
 * where XXXX is a 4-digit number with leading zeros
 */
export function generateSubDepartmentUniqueId(): string {
  // Generate a random 4-digit number
  const randomNum = Math.floor(1000 + Math.random() * 9000)
  return `SUBDEPT-${randomNum.toString().padStart(4, "0")}`
}

/**
 * Validate sub-department code format
 */
export function validateSubDepartmentCode(code: string): boolean {
  // Sub-department code should be alphanumeric, 2-20 characters
  return /^[A-Z0-9]{2,20}$/i.test(code)
}

