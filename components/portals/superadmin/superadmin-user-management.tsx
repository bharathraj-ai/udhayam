"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  UserPlus, 
  Download, 
  Users, 
  Shield, 
  UserCheck, 
  UserX,
  Mail,
  Phone,
  Calendar,
  Building2,
  ChevronDown,
  X,
  Loader2
} from "lucide-react"

export type UserRole = "superadmin" | "admin" | "department_admin" | "coordinator" | "student_user"

interface User {
  id: number
  name: string
  email: string
  phone: string
  role: UserRole
  department?: string
  collegeName?: string
  status: "active" | "inactive"
  joinDate: string
  lastActive?: string
}

const ROLE_COLORS: Record<UserRole, string> = {
  superadmin: "bg-red-100 text-red-700 border-red-200",
  admin: "bg-purple-100 text-purple-700 border-purple-200",
  department_admin: "bg-indigo-100 text-indigo-700 border-indigo-200",
  coordinator: "bg-blue-100 text-blue-700 border-blue-200",
  student_user: "bg-green-100 text-green-700 border-green-200",
}

const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: "Super Admin",
  admin: "Admin",
  department_admin: "Department Admin",
  coordinator: "Coordinator",
  student_user: "Student/User",
}

// Internal roles: superadmin, admin, department_admin, coordinator
// External roles: student_user
const INTERNAL_ROLES: UserRole[] = ["superadmin", "admin", "department_admin", "coordinator"]
const EXTERNAL_ROLES: UserRole[] = ["student_user"]

const isInternalUser = (role: UserRole): boolean => INTERNAL_ROLES.includes(role)

export function SuperAdminUserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<"all" | "internal" | "external">("all")
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/users/all?page=1&limit=1000")
        if (response.ok) {
          const result = await response.json()
          setUsers(result.data || [])
        } else {
          console.error("Failed to fetch users")
          setUsers([])
        }
      } catch (error) {
        console.error("Error fetching users:", error)
        setUsers([])
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // Filter users based on search, category, role, and status
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.includes(searchQuery)

    const matchesCategory = 
      categoryFilter === "all" ||
      (categoryFilter === "internal" && isInternalUser(user.role)) ||
      (categoryFilter === "external" && !isInternalUser(user.role))

    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesStatus = statusFilter === "all" || user.status === statusFilter

    return matchesSearch && matchesCategory && matchesRole && matchesStatus
  })

  const internalUsers = filteredUsers.filter((u) => isInternalUser(u.role))
  const externalUsers = filteredUsers.filter((u) => !isInternalUser(u.role))

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setShowEditModal(true)
  }

  const handleSaveUser = async () => {
    if (!editingUser) return

    try {
      // Prepare update data - map the UI fields to database fields
      const updateData: any = {
        fullName: editingUser.name,
        displayName: editingUser.name,
        email: editingUser.email,
        mobile: editingUser.phone,
        role: editingUser.role,
      }

      if (editingUser.department) {
        updateData.department = editingUser.department
      }

      const response = await fetch(`/api/users/update/${editingUser.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        // Refresh users from API to get updated data
        const fetchResponse = await fetch("/api/users/all")
        if (fetchResponse.ok) {
          const updatedUsers = await fetchResponse.json()
          setUsers(updatedUsers)
        }
        setShowEditModal(false)
        setEditingUser(null)
      } else {
        const error = await response.json()
        alert(`Failed to update user: ${error.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error updating user:", error)
      alert("Failed to update user. Please try again.")
    }
  }

  const handleToggleStatus = async (userId: number) => {
    try {
      const user = users.find((u) => u.id === userId)
      if (!user) return

      const newStatus = user.status === "active" ? "inactive" : "active"
      
      const response = await fetch(`/api/users/update/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isOnboarded: newStatus === "active" }),
      })

      if (response.ok) {
        // Refresh users from API
        const fetchResponse = await fetch("/api/users/all")
        if (fetchResponse.ok) {
          const updatedUsers = await fetchResponse.json()
          setUsers(updatedUsers)
        }
      } else {
        const error = await response.json()
        alert(`Failed to update user status: ${error.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error toggling user status:", error)
      alert("Failed to update user status. Please try again.")
    }
  }

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user?")) {
      return
    }

    try {
      const response = await fetch(`/api/users/update/${userId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // Refresh users from API
        const fetchResponse = await fetch("/api/users/all")
        if (fetchResponse.ok) {
          const updatedUsers = await fetchResponse.json()
          setUsers(updatedUsers)
        }
      } else {
        const error = await response.json()
        alert(`Failed to delete user: ${error.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error deleting user:", error)
      alert("Failed to delete user. Please try again.")
    }
  }

  const handleExport = () => {
    // Export functionality - would implement actual CSV/Excel export
    alert("Export functionality will be implemented")
  }

  if (loading) {
    return (
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
              <Users className="w-10 h-10 text-red-600" />
              User Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage all users, roles, and permissions across the system
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white gap-2">
              <UserPlus className="w-4 h-4" />
              Add User
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold text-foreground">{users.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Internal Users</p>
                <p className="text-2xl font-bold text-purple-600">
                  {users.filter((u) => isInternalUser(u.role)).length}
                </p>
              </div>
              <Shield className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">External Users</p>
                <p className="text-2xl font-bold text-green-600">
                  {users.filter((u) => !isInternalUser(u.role)).length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold text-green-600">
                  {users.filter((u) => u.status === "active").length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as "all" | "internal" | "external")}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Categories</option>
                <option value="internal">Internal</option>
                <option value="external">External</option>
              </select>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as UserRole | "all")}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Roles</option>
                {Object.entries(ROLE_LABELS).map(([role, label]) => (
                  <option key={role} value={role}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Users List */}
        <div className="space-y-6">
          {/* Internal Users Section */}
          {categoryFilter === "all" || categoryFilter === "internal" ? (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Shield className="w-6 h-6 text-purple-600" />
                  Internal Users ({internalUsers.length})
                </h2>
              </div>
              <div className="space-y-3">
                {internalUsers.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No internal users found</p>
                ) : (
                  internalUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {user.name[0]}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{user.name}</h3>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium border ${ROLE_COLORS[user.role]}`}
                            >
                              {ROLE_LABELS[user.role]}
                            </span>
                            {user.status === "active" ? (
                              <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700">
                                Active
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded text-xs bg-red-100 text-red-700">
                                Inactive
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-4 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </span>
                            {user.department && (
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {user.department}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Joined {user.joinDate}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleToggleStatus(user.id)}
                          className={user.status === "active" ? "text-orange-600" : "text-green-600"}
                        >
                          {user.status === "active" ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ) : null}

          {/* External Users Section */}
          {categoryFilter === "all" || categoryFilter === "external" ? (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <UserCheck className="w-6 h-6 text-green-600" />
                  External Users ({externalUsers.length})
                </h2>
              </div>
              <div className="space-y-3">
                {externalUsers.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No external users found</p>
                ) : (
                  externalUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold">
                          {user.name[0]}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{user.name}</h3>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium border ${ROLE_COLORS[user.role]}`}
                            >
                              {ROLE_LABELS[user.role]}
                            </span>
                            {user.status === "active" ? (
                              <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700">
                                Active
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded text-xs bg-red-100 text-red-700">
                                Inactive
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-4 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </span>
                            {user.collegeName && (
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {user.collegeName}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Joined {user.joinDate}
                            </span>
                            {user.lastActive && (
                              <span className="text-xs text-muted-foreground">
                                Last active: {user.lastActive}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleToggleStatus(user.id)}
                          className={user.status === "active" ? "text-orange-600" : "text-green-600"}
                        >
                          {user.status === "active" ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ) : null}
        </div>

        {/* Edit Modal */}
        {showEditModal && editingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-foreground">Edit User</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowEditModal(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Name</label>
                  <Input
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <Input
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Role</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                    className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  >
                    {Object.entries(ROLE_LABELS).map(([role, label]) => (
                      <option key={role} value={role}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                {editingUser.department && (
                  <div>
                    <label className="text-sm font-medium text-foreground">Department</label>
                    <Input
                      value={editingUser.department}
                      onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                )}
                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveUser} className="flex-1">
                    Save Changes
                  </Button>
                  <Button variant="outline" onClick={() => setShowEditModal(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

