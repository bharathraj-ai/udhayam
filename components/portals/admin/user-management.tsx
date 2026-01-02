"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { SearchIcon, EditIcon, TrashIcon, PlusIcon, ShieldIcon } from "@/lib/svg-icons"

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export type UserRole = "superadmin" | "admin" | "department_admin" | "coordinator" | "student"

interface User {
  id: number
  name: string
  email: string
  phone: string
  role: UserRole
  department?: string
  status: "active" | "inactive"
  joinDate: string
}

const ROLE_COLORS: Record<UserRole, string> = {
  superadmin: "bg-red-50 text-red-600",
  admin: "bg-purple-50 text-purple-600",
  department_admin: "bg-indigo-50 text-indigo-600",
  coordinator: "bg-blue-50 text-blue-600",
  student: "bg-green-50 text-green-600",
}

const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: "Super Admin",
  admin: "Admin",
  department_admin: "Department Admin",
  coordinator: "Coordinator",
  student: "Student/User",
}

interface UserManagementProps {
  role?: string
  department?: string | null
}

export function UserManagement({ role, department }: UserManagementProps) {
  const isDepartmentAdmin = role === "department_admin"
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState<UserRole | "all">("all")
  const [filterDepartment, setFilterDepartment] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "student" as UserRole,
    department: "",
  })

  const abortControllerRef = useRef<AbortController | null>(null)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await fetch("/api/users/departments")
      if (response.ok) {
        const depts = await response.json()
        setDepartments(depts)
      }
    } catch (error) {
      console.error("Error fetching departments:", error)
    }
  }, [])

  const fetchUsers = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        role: filterRole === "all" ? "all" : filterRole,
        department: filterDepartment === "all" ? "all" : filterDepartment,
        search: debouncedSearchTerm || "",
      })

      if (isDepartmentAdmin && department) {
        params.set("department", department)
      }

      const response = await fetch(`/api/users/all?${params.toString()}`, {
        signal: abortController.signal,
      })

      if (response.ok) {
        const result = await response.json()
        setUsers(result.data || [])
        setTotal(result.pagination?.total || 0)
        setTotalPages(result.pagination?.totalPages || 1)
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("Failed to fetch users:", response.status, errorData)
        setUsers([])
        setTotal(0)
        setTotalPages(1)
      }
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Error fetching users:", error)
        setUsers([])
        setTotal(0)
        setTotalPages(1)
      }
    } finally {
      if (!abortController.signal.aborted) {
        setLoading(false)
      }
    }
  }, [currentPage, filterRole, filterDepartment, debouncedSearchTerm, isDepartmentAdmin, department])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearchTerm, filterRole, filterDepartment])

  useEffect(() => {
    fetchUsers()

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchUsers])

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage)
    }
  }

  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i)
        }
        pages.push("...")
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push("...")
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push("...")
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push("...")
        pages.push(totalPages)
      }
    }

    return pages
  }

  const startIndex = (currentPage - 1) * 10 + 1
  const endIndex = Math.min(currentPage * 10, total)

  const handleAddUser = () => {
    if (!formData.name || !formData.email || !formData.phone) {
      alert("Please fill in all required fields")
      return
    }

    const newUser: User = {
      id: Math.max(...users.map((u) => u.id), 0) + 1,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      department: formData.department || undefined,
      status: "active",
      joinDate: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    }

    setUsers([...users, newUser])
    setFormData({ name: "", email: "", phone: "", role: "student", department: "" })
    setIsAddingUser(false)
    fetchUsers()
  }

  const handleDeleteUser = async (id: number) => {
    try {
      const response = await fetch(`/api/users/update/${id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        fetchUsers()
      } else {
        alert("Failed to delete user")
      }
    } catch (error) {
      console.error("Error deleting user:", error)
      alert("Failed to delete user")
    }
  }

  const handleToggleStatus = async (id: number) => {
    try {
      const user = users.find((u) => u.id === id)
      if (!user) return

      const response = await fetch(`/api/users/update/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isOnboarded: user.status === "active" ? false : true,
        }),
      })

      if (response.ok) {
        fetchUsers()
      } else {
        alert("Failed to update user status")
      }
    } catch (error) {
      console.error("Error updating user status:", error)
      alert("Failed to update user status")
    }
  }

  const roleStats = [
    {
      role: "superadmin" as UserRole,
      label: "Super Admins",
      count: 0,
    },
    { role: "admin" as UserRole, label: "Admins", count: 0 },
    {
      role: "department_admin" as UserRole,
      label: "Department Admins",
      count: 0,
    },
    { role: "coordinator" as UserRole, label: "Coordinators", count: 0 },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {roleStats.map((stat) => (
          <Card key={stat.role} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.count}</p>
              </div>
              <div className={`${ROLE_COLORS[stat.role]} p-3 rounded-lg`}>
                <ShieldIcon className="w-5 h-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              disabled={loading}
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value as UserRole | "all")
              setCurrentPage(1)
            }}
            className="px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-600"
            disabled={loading}
          >
            <option value="all">All Roles</option>
            <option value="superadmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="department_admin">Department Admin</option>
            <option value="coordinator">Coordinator</option>
            <option value="student">Student/User</option>
          </select>
          {!isDepartmentAdmin && (
            <select
              value={filterDepartment}
              onChange={(e) => {
                setFilterDepartment(e.target.value)
                setCurrentPage(1)
              }}
              className="px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={loading}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          )}
          {!isDepartmentAdmin && (
            <Button
              onClick={() => setIsAddingUser(!isAddingUser)}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
              disabled={loading}
            >
              <PlusIcon className="w-4 h-4" />
              Add User
            </Button>
          )}
        </div>
      </Card>

      {!isDepartmentAdmin && (
        <>
          {/* Add User Form */}
          {isAddingUser && (
        <Card className="p-6 bg-blue-50 border border-blue-200">
          <h3 className="text-lg font-semibold text-foreground mb-4">Add New User</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-white"
            />
            <Input
              placeholder="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-white"
            />
            <Input
              placeholder="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="bg-white"
            />
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="px-4 py-2 border border-border rounded-lg bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="volunteer">Volunteer</option>
              <option value="event_admin">Event Admin</option>
              <option value="admin">Admin</option>
              <option value="superadmin">Super Admin</option>
            </select>
            {(formData.role === "department_admin" || formData.role === "coordinator") && (
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="px-4 py-2 border border-border rounded-lg bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleAddUser} className="bg-green-600 hover:bg-green-700 text-white">
              Save User
            </Button>
            <Button onClick={() => setIsAddingUser(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </Card>
      )}
        </>
      )}

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Users {total > 0 && `(${total})`}
          </h3>
          {total > 0 && (
            <p className="text-sm text-muted-foreground">
              Showing {startIndex}-{endIndex} of {total} users
            </p>
          )}
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 font-semibold text-foreground px-4">Name</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Email</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Phone</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Role</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Department</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Status</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Join Date</th>
                    <th className="text-right py-3 font-semibold text-foreground px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id} className="border-b border-border hover:bg-muted transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">{user.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{user.email}</td>
                        <td className="py-3 px-4 text-muted-foreground">{user.phone}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${ROLE_COLORS[user.role]}`}>
                            {ROLE_LABELS[user.role]}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{user.department || "-"}</td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleToggleStatus(user.id)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                              user.status === "active"
                                ? "bg-green-50 text-green-600 hover:bg-green-100"
                                : "bg-red-50 text-red-600 hover:bg-red-100"
                            }`}
                          >
                            {user.status === "active" ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{user.joinDate}</td>
                        <td className="py-3 px-4 text-right flex gap-2 justify-end">
                          {!isDepartmentAdmin && (
                            <>
                              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                                <EditIcon className="w-4 h-4" />
                              </Button>
                              {user.role !== "department_admin" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="gap-1 bg-transparent hover:bg-red-50"
                                >
                                  <TrashIcon className="w-4 h-4 text-red-600" />
                                </Button>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-muted-foreground">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1 || loading}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {getPageNumbers().map((pageNum, index) => (
                      <div key={index}>
                        {pageNum === "..." ? (
                          <span className="px-2 text-muted-foreground">...</span>
                        ) : (
                          <Button
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(pageNum as number)}
                            disabled={loading}
                            className={currentPage === pageNum ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
                          >
                            {pageNum}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages || loading}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Role Permissions Info */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Role Permissions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <h4 className="font-semibold text-red-600 mb-2">Super Admin</h4>
            <ul className="text-xs text-red-700 space-y-1">
              <li>✓ Full system access</li>
              <li>✓ Manage all admins and roles</li>
              <li>✓ Create and delete events</li>
              <li>✓ View all reports and analytics</li>
            </ul>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="font-semibold text-purple-600 mb-2">Admin</h4>
            <ul className="text-xs text-purple-700 space-y-1">
              <li>✓ Manage events and registrations</li>
              <li>✓ Manage department admins</li>
              <li>✓ View payment reports</li>
              <li>✗ Cannot delete events</li>
            </ul>
          </div>

          <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
            <h4 className="font-semibold text-indigo-600 mb-2">Department Admin</h4>
            <ul className="text-xs text-indigo-700 space-y-1">
              <li>✓ Manage department events</li>
              <li>✓ Handle department registrations</li>
              <li>✓ Manage coordinators</li>
              <li>✓ View department reports</li>
            </ul>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-600 mb-2">Coordinator</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ Manage assigned events</li>
              <li>✓ Handle registrations</li>
              <li>✓ Manage registrations</li>
              <li>✓ Manage event volunteers</li>
            </ul>
          </div>

          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-600 mb-2">Student/User</h4>
            <ul className="text-xs text-green-700 space-y-1">
              <li>✓ Register for events</li>
              <li>✓ View registered events</li>
              <li>✓ Access digital passes</li>
              <li>✗ Cannot modify events</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}
