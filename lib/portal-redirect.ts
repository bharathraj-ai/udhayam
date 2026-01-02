/**
 * Get the portal URL based on user role
 */
export function getPortalUrl(role: string | null | undefined, isOnboarded: boolean = false): string {
  // If not onboarded, redirect to onboarding
  if (!isOnboarded) {
    return "/portal/user?page=onboarding"
  }

  // Map roles to portal URLs
  switch (role) {
    case "superadmin":
      return "/portal/superadmin"
    case "admin":
      return "/portal/admin"
    case "department_admin":
      return "/portal/admin?page=dashboard" // Department admins go directly to dashboard (no overview)
    case "coordinator":
      return "/portal/coordinator"
    case "student_user":
    default:
      return "/portal/user"
  }
}

/**
 * Check if a user has access to a specific portal based on their role
 */
export function hasPortalAccess(userRole: string | null | undefined, portalPath: string): boolean {
  if (!userRole) return false

  switch (portalPath) {
    case "/portal/superadmin":
      return userRole === "superadmin"
    case "/portal/admin":
      return userRole === "admin" || userRole === "department_admin"
    case "/portal/coordinator":
      return userRole === "coordinator"
    case "/portal/user":
      // Only student users can access user portal
      return userRole === "student_user"
    default:
      return false
  }
}

/**
 * Get allowed roles for a specific portal
 */
export function getAllowedRoles(portalPath: string): string[] {
  switch (portalPath) {
    case "/portal/superadmin":
      return ["superadmin"]
    case "/portal/admin":
      return ["admin", "department_admin"]
    case "/portal/coordinator":
      return ["coordinator"]
    case "/portal/user":
      return ["student_user"]
    default:
      return []
  }
}



