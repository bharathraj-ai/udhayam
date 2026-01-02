"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import {
  Search,
  Building2,
  Plus,
  Edit,
  Trash2,
  X,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Calendar,
  Users,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Archive,
} from "lucide-react"

type DepartmentStatus = "active" | "inactive" | "archived"

interface Department {
  id: string
  uniqueId: string
  name: string
  code: string
  description?: string | null
  headOfDepartment?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  location?: string | null
  website?: string | null
  status: DepartmentStatus
  establishedDate?: string | null
  totalStudents?: number | null
  totalFaculty?: number | null
  additionalInfo?: any
  createdAt: string
  updatedAt: string
}

const STATUS_COLORS: Record<DepartmentStatus, string> = {
  active: "bg-green-100 text-green-700 border-green-200",
  inactive: "bg-gray-100 text-gray-700 border-gray-200",
  archived: "bg-orange-100 text-orange-700 border-orange-200",
}

const STATUS_LABELS: Record<DepartmentStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  archived: "Archived",
}

interface DepartmentAdmin {
  id: number
  name: string
  email: string
  fullName?: string | null
  displayName?: string | null
}

export function SuperAdminDepartmentManagement() {
  const { userData, refreshToken } = useAuth()
  const [departments, setDepartments] = useState<Department[]>([])
  const [departmentAdmins, setDepartmentAdmins] = useState<DepartmentAdmin[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingAdmins, setLoadingAdmins] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<DepartmentStatus | "all">("all")
  const [showModal, setShowModal] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [formData, setFormData] = useState<Partial<Department>>({
    name: "",
    code: "",
    description: "",
    headOfDepartment: "",
    email: "",
    phone: "",
    address: "",
    location: "",
    website: "",
    status: "active",
    establishedDate: "",
    totalStudents: 0,
    totalFaculty: 0,
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  // Helper function to get valid token (refresh if needed)
  const getValidToken = async (): Promise<string | null> => {
    let token = localStorage.getItem("accessToken")

    if (!token) {
      // Try to refresh
      token = await refreshToken()
    }

    return token
  }

  // Fetch department admins from API
  const fetchDepartmentAdmins = async () => {
    try {
      setLoadingAdmins(true)
      let token = await getValidToken()

      const headers: HeadersInit = {
        "Content-Type": "application/json",
      }

      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }

      const response = await fetch("/api/users/all?limit=1000", {
        headers,
      })

      if (response.ok) {
        const result = await response.json()
        const users = result.data || []

        // Debug: Log all users and their roles
        console.log("=== Department Admin Debug ===")
        console.log("Total users fetched:", users.length)

        // Log all roles found
        const allRoles = users.map((u: any) => u.role)
        const uniqueRoles = [...new Set(allRoles)]
        console.log("Unique roles found:", uniqueRoles)
        console.log("All users with roles:", users.map((u: any) => ({
          email: u.email,
          role: u.role,
          roleType: typeof u.role,
          roleString: String(u.role)
        })))

        // Filter for department_admin role
        // Prisma enums are returned as strings
        const admins = users
          .filter((user: any) => {
            const role = user.role

            // Direct string comparison (Prisma enums are strings)
            const isMatch = role === "department_admin"

            if (isMatch) {
              console.log(`✓ MATCH: ${user.email} has role "${role}"`)
            } else {
              console.log(`✗ NO MATCH: ${user.email} has role "${role}" (expected "department_admin")`)
            }

            return isMatch
          })
          .map((user: any) => {
            const name = user.name || user.fullName || user.displayName || user.email.split("@")[0]
            return {
              id: user.id,
              name: name,
              email: user.email,
              fullName: user.fullName,
              displayName: user.displayName,
            }
          })

        console.log(`Found ${admins.length} department admin(s):`, admins)
        console.log("=== End Debug ===")
        setDepartmentAdmins(admins)
      } else {
        const errorData = await response.json()
        console.error("Failed to fetch department admins:", errorData)
        alert(`Failed to load department admins: ${errorData.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error fetching department admins:", error)
      alert("Failed to load department admins. Please refresh the page.")
    } finally {
      setLoadingAdmins(false)
    }
  }

  // Fetch departments from API
  const fetchDepartments = async () => {
    try {
      setLoading(true)
      let token = await getValidToken()

      if (!token) {
        alert("Please log in again. Your session has expired.")
        window.location.href = "/public/auth/login"
        return
      }

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      }

      let response = await fetch("/api/departments", {
        headers,
      })

      // If token expired, try refreshing and retry once
      if (response.status === 401) {
        token = await refreshToken()
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
          response = await fetch("/api/departments", {
            headers,
          })
        } else {
          alert("Please log in again. Your session has expired.")
          window.location.href = "/public/auth/login"
          return
        }
      }

      if (response.ok) {
        const result = await response.json()
        setDepartments(result.data || [])
      } else {
        const error = await response.json()
        console.error("Failed to fetch departments:", error)
        if (response.status !== 401) {
          alert(`Failed to fetch departments: ${error.error || "Unknown error"}`)
        }
      }
    } catch (error) {
      console.error("Error fetching departments:", error)
      alert("Failed to fetch departments. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDepartments()
    fetchDepartmentAdmins()
  }, [])

  // Filter departments
  const filteredDepartments = departments.filter((dept) => {
    const matchesSearch =
      dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.uniqueId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dept.headOfDepartment &&
        dept.headOfDepartment.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === "all" || dept.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleCreateNew = () => {
    setEditingDepartment(null)
    setFormData({
      name: "",
      code: "",
      description: "",
      headOfDepartment: "",
      email: "",
      phone: "",
      address: "",
      location: "",
      website: "",
      status: "active",
      establishedDate: "",
      totalStudents: 0,
      totalFaculty: 0,
    })
    setFormErrors({})
    setShowModal(true)
  }

  const handleEdit = (department: Department) => {
    setEditingDepartment(department)
    setFormData({
      name: department.name,
      code: department.code,
      description: department.description || "",
      headOfDepartment: department.headOfDepartment || "",
      email: department.email || "",
      phone: department.phone || "",
      address: department.address || "",
      location: department.location || "",
      website: department.website || "",
      status: department.status,
      establishedDate: department.establishedDate
        ? new Date(department.establishedDate).toISOString().split("T")[0]
        : "",
      totalStudents: department.totalStudents || 0,
      totalFaculty: department.totalFaculty || 0,
    })
    setFormErrors({})
    setShowModal(true)
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.name || formData.name.trim() === "") {
      errors.name = "Name is required"
    }

    if (!formData.code || formData.code.trim() === "") {
      errors.code = "Code is required"
    } else if (!/^[A-Z0-9]{2,10}$/.test(formData.code.toUpperCase())) {
      errors.code = "Code must be 2-10 uppercase alphanumeric characters"
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format"
    }

    if (formData.totalStudents !== undefined && formData.totalStudents !== null && formData.totalStudents < 0) {
      errors.totalStudents = "Total students cannot be negative"
    }

    if (formData.totalFaculty !== undefined && formData.totalFaculty !== null && formData.totalFaculty < 0) {
      errors.totalFaculty = "Total faculty cannot be negative"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      let token = await getValidToken()

      if (!token) {
        alert("Please log in again. Your session has expired.")
        window.location.href = "/public/auth/login"
        return
      }

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      }

      const payload = {
        ...formData,
        code: formData.code?.toUpperCase(),
        totalStudents: formData.totalStudents || 0,
        totalFaculty: formData.totalFaculty || 0,
      }

      let response
      if (editingDepartment) {
        // Update
        response = await fetch(`/api/departments/${editingDepartment.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        })
      } else {
        // Create
        response = await fetch("/api/departments", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        })
      }

      if (response.ok) {
        setShowModal(false)
        fetchDepartments()
      } else {
        const error = await response.json()
        alert(`Failed to ${editingDepartment ? "update" : "create"} department: ${error.error || error.success === false ? error.error : "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error saving department:", error)
      alert(`Failed to ${editingDepartment ? "update" : "create"} department. Please try again.`)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (department: Department) => {
    if (
      !confirm(
        `Are you sure you want to delete "${department.name}"? This action cannot be undone.`
      )
    ) {
      return
    }

    try {
      let token = await getValidToken()

      if (!token) {
        alert("Please log in again. Your session has expired.")
        window.location.href = "/public/auth/login"
        return
      }

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      }

      let response = await fetch(`/api/departments/${department.id}`, {
        method: "DELETE",
        headers,
      })

      // If token expired, try refreshing and retry once
      if (response.status === 401) {
        token = await refreshToken()
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
          response = await fetch(`/api/departments/${department.id}`, {
            method: "DELETE",
            headers,
          })
        } else {
          alert("Please log in again. Your session has expired.")
          window.location.href = "/public/auth/login"
          return
        }
      }

      if (response.ok) {
        fetchDepartments()
      } else {
        const error = await response.json()
        if (response.status !== 401) {
          alert(`Failed to delete department: ${error.error || "Unknown error"}`)
        }
      }
    } catch (error) {
      console.error("Error deleting department:", error)
      alert("Failed to delete department. Please try again.")
    }
  }

  if (loading) {
    return (
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-red-600 mx-auto mb-4" />
            <p className="text-muted-foreground">Loading departments...</p>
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
              <Building2 className="w-10 h-10 text-red-600" />
              Department Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Create, update, and manage all departments in the system
            </p>
          </div>
          <Button
            onClick={handleCreateNew}
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Department
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Departments</p>
                <p className="text-2xl font-bold text-foreground">{departments.length}</p>
              </div>
              <Building2 className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {departments.filter((d) => d.status === "active").length}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold text-purple-600">
                  {departments.reduce((sum, d) => sum + (d.totalStudents || 0), 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Faculty</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {departments.reduce((sum, d) => sum + (d.totalFaculty || 0), 0)}
                </p>
              </div>
              <GraduationCap className="w-8 h-8 text-indigo-600 opacity-20" />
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
                  placeholder="Search by name, code, unique ID, or head of department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as DepartmentStatus | "all")
              }
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Status</option>
              {Object.entries(STATUS_LABELS).map(([status, label]) => (
                <option key={status} value={status}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {/* Departments List */}
        <Card className="p-6">
          <div className="space-y-4">
            {filteredDepartments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                {searchQuery || statusFilter !== "all"
                  ? "No departments found matching your filters"
                  : "No departments found. Create your first department!"}
              </p>
            ) : (
              filteredDepartments.map((department) => (
                <div
                  key={department.id}
                  className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold">
                      {department.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-foreground text-lg">
                          {department.name}
                        </h3>
                        <span className="px-2 py-1 rounded text-xs font-medium border bg-blue-100 text-blue-700 border-blue-200">
                          {department.code}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">
                          {department.uniqueId}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium border ${STATUS_COLORS[department.status]}`}
                        >
                          {STATUS_LABELS[department.status]}
                        </span>
                      </div>
                      {department.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {department.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                        {department.headOfDepartment && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {department.headOfDepartment}
                          </span>
                        )}
                        {department.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {department.email}
                          </span>
                        )}
                        {department.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {department.phone}
                          </span>
                        )}
                        {department.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {department.location}
                          </span>
                        )}
                        {department.website && (
                          <span className="flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {department.website}
                          </span>
                        )}
                        {department.totalStudents !== null && department.totalStudents !== undefined && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {department.totalStudents} students
                          </span>
                        )}
                        {department.totalFaculty !== null && department.totalFaculty !== undefined && (
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-3 h-3" />
                            {department.totalFaculty} faculty
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(department)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(department)}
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

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-foreground">
                    {editingDepartment ? "Edit Department" : "Create New Department"}
                  </h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowModal(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  {/* Name and Code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Department Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={formData.name || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="e.g., Computer Science"
                        className={formErrors.name ? "border-red-500" : ""}
                      />
                      {formErrors.name && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Department Code <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={formData.code || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, code: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g., CS"
                        className={formErrors.code ? "border-red-500" : ""}
                        maxLength={10}
                      />
                      {formErrors.code && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.code}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        2-10 uppercase alphanumeric characters
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Department description..."
                      rows={3}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground resize-none"
                    />
                  </div>

                  {/* Head of Department and Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Head of Department
                      </label>
                      {loadingAdmins ? (
                        <div className="flex items-center gap-2 px-3 py-2 border border-border rounded-md bg-background">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Loading admins...</span>
                        </div>
                      ) : (
                        <>
                          <select
                            value={
                              formData.headOfDepartment &&
                                departmentAdmins.some(
                                  (admin) => admin.name === formData.headOfDepartment
                                )
                                ? formData.headOfDepartment
                                : ""
                            }
                            onChange={(e) =>
                              setFormData({ ...formData, headOfDepartment: e.target.value || null })
                            }
                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                          >
                            <option value="">Select Department Admin</option>
                            {departmentAdmins.map((admin) => (
                              <option key={admin.id} value={admin.name}>
                                {admin.name} {admin.email && `(${admin.email})`}
                              </option>
                            ))}
                          </select>
                          {/* Show current value if it doesn't match any admin */}
                          {formData.headOfDepartment &&
                            !departmentAdmins.some(
                              (admin) => admin.name === formData.headOfDepartment
                            ) && (
                              <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
                                <p className="text-xs text-amber-800">
                                  <strong>Current Head:</strong> {formData.headOfDepartment}
                                </p>
                                <p className="text-xs text-amber-700 mt-1">
                                  This value doesn't match any department admin. Please select a valid admin from the dropdown above.
                                </p>
                              </div>
                            )}
                        </>
                      )}
                      {departmentAdmins.length === 0 && !loadingAdmins && (
                        <div className="mt-2">
                          <p className="text-xs text-amber-600 font-medium mb-1">
                            ⚠️ No department admins found.
                          </p>
                          <p className="text-xs text-muted-foreground">
                            To create a department admin:
                          </p>
                          <ol className="text-xs text-muted-foreground mt-1 ml-4 list-decimal">
                            <li>Go to User Management</li>
                            <li>Create or edit a user</li>
                            <li>Set their role to "Department Admin"</li>
                            <li>Come back here to assign them as head of department</li>
                          </ol>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Status
                      </label>
                      <select
                        value={formData.status || "active"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            status: e.target.value as DepartmentStatus,
                          })
                        }
                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Email
                      </label>
                      <Input
                        type="email"
                        value={formData.email || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="dept@example.com"
                        className={formErrors.email ? "border-red-500" : ""}
                      />
                      {formErrors.email && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Phone
                      </label>
                      <Input
                        value={formData.phone || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+1 234 567 8900"
                      />
                    </div>
                  </div>

                  {/* Location Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Location
                      </label>
                      <Input
                        value={formData.location || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, location: e.target.value })
                        }
                        placeholder="e.g., Building A, Room 101"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Website
                      </label>
                      <Input
                        value={formData.website || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, website: e.target.value })
                        }
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Address
                    </label>
                    <textarea
                      value={formData.address || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      placeholder="Full address..."
                      rows={2}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground resize-none"
                    />
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Established Date
                      </label>
                      <Input
                        type="date"
                        value={formData.establishedDate || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, establishedDate: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Total Students
                      </label>
                      <Input
                        type="number"
                        value={formData.totalStudents || 0}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            totalStudents: parseInt(e.target.value) || 0,
                          })
                        }
                        min={0}
                        className={formErrors.totalStudents ? "border-red-500" : ""}
                      />
                      {formErrors.totalStudents && (
                        <p className="text-xs text-red-500 mt-1">
                          {formErrors.totalStudents}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Total Faculty
                      </label>
                      <Input
                        type="number"
                        value={formData.totalFaculty || 0}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            totalFaculty: parseInt(e.target.value) || 0,
                          })
                        }
                        min={0}
                        className={formErrors.totalFaculty ? "border-red-500" : ""}
                      />
                      {formErrors.totalFaculty && (
                        <p className="text-xs text-red-500 mt-1">
                          {formErrors.totalFaculty}
                        </p>
                      )}
                    </div>
                  </div>

                  {editingDepartment && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm text-muted-foreground">
                        <strong>Unique ID:</strong> {editingDepartment.uniqueId}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Created:</strong>{" "}
                        {new Date(editingDepartment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 mt-6">
                  <Button variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Saving...
                      </>
                    ) : editingDepartment ? (
                      "Update Department"
                    ) : (
                      "Create Department"
                    )}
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

