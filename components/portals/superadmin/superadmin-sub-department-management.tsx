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
  Users,
  CheckCircle2,
  XCircle,
  Archive,
  FolderTree,
} from "lucide-react"

type SubDepartmentStatus = "active" | "inactive" | "archived"

interface SubDepartment {
  id: string
  uniqueId: string
  name: string
  code: string
  description?: string | null
  headOfSubDepartment?: string | null
  email?: string | null
  phone?: string | null
  location?: string | null
  status: SubDepartmentStatus
  totalMembers?: number | null
  additionalInfo?: any
  createdAt: string
  updatedAt: string
}

const STATUS_COLORS: Record<SubDepartmentStatus, string> = {
  active: "bg-green-100 text-green-700 border-green-200",
  inactive: "bg-gray-100 text-gray-700 border-gray-200",
  archived: "bg-orange-100 text-orange-700 border-orange-200",
}

const STATUS_LABELS: Record<SubDepartmentStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  archived: "Archived",
}

interface Coordinator {
  id: number
  name: string
  email: string
  fullName?: string | null
  displayName?: string | null
}

export function SuperAdminSubDepartmentManagement() {
  const { userData, refreshToken } = useAuth()
  const [subDepartments, setSubDepartments] = useState<SubDepartment[]>([])
  const [coordinators, setCoordinators] = useState<Coordinator[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingCoordinators, setLoadingCoordinators] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<SubDepartmentStatus | "all">("all")
  const [showModal, setShowModal] = useState(false)
  const [editingSubDepartment, setEditingSubDepartment] = useState<SubDepartment | null>(null)
  const [formData, setFormData] = useState<Partial<SubDepartment>>({
    name: "",
    code: "",
    description: "",
    headOfSubDepartment: "",
    email: "",
    phone: "",
    location: "",
    status: "active",
    totalMembers: 0,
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

  // Fetch coordinators from API
  const fetchCoordinators = async () => {
    try {
      setLoadingCoordinators(true)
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

        // Filter for coordinator role
        const coordinatorsList = users
          .filter((user: any) => {
            const role = user.role
            // Handle both database role and mapped role
            return role === "coordinator" || role === "faculty_coordinator" || role === "student_coordinator"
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

        console.log(`Found ${coordinatorsList.length} coordinator(s):`, coordinatorsList)
        setCoordinators(coordinatorsList)
      } else {
        console.error("Failed to fetch coordinators")
      }
    } catch (error) {
      console.error("Error fetching coordinators:", error)
    } finally {
      setLoadingCoordinators(false)
    }
  }

  // Fetch sub-departments from API
  const fetchSubDepartments = async () => {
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

      const params = new URLSearchParams()
      if (statusFilter !== "all") {
        params.append("status", statusFilter)
      }

      let response = await fetch(`/api/sub-departments?${params.toString()}`, {
        headers,
      })

      // If token expired, try refreshing and retry once
      if (response.status === 401) {
        token = await refreshToken()
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
          response = await fetch(`/api/sub-departments?${params.toString()}`, {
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
        setSubDepartments(result.data || [])
      } else {
        const error = await response.json()
        console.error("Failed to fetch sub-departments:", error)
        if (response.status !== 401) {
          alert(`Failed to fetch sub-departments: ${error.error || "Unknown error"}`)
        }
      }
    } catch (error) {
      console.error("Error fetching sub-departments:", error)
      alert("Failed to fetch sub-departments. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoordinators()
    fetchSubDepartments()
  }, [statusFilter])

  // Filter sub-departments by search query
  const filteredSubDepartments = subDepartments.filter((subDept) => {
    const matchesSearch =
      subDept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subDept.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subDept.uniqueId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (subDept.headOfSubDepartment &&
        subDept.headOfSubDepartment.toLowerCase().includes(searchQuery.toLowerCase()))

    return matchesSearch
  })

  const handleCreateNew = () => {
    setEditingSubDepartment(null)
    setFormData({
      name: "",
      code: "",
      description: "",
      headOfSubDepartment: "",
      email: "",
      phone: "",
      location: "",
      status: "active",
      totalMembers: 0,
    })
    setFormErrors({})
    setShowModal(true)
  }

  const handleEdit = (subDepartment: SubDepartment) => {
    setEditingSubDepartment(subDepartment)
    setFormData({
      name: subDepartment.name,
      code: subDepartment.code,
      description: subDepartment.description || "",
      headOfSubDepartment: subDepartment.headOfSubDepartment || "",
      email: subDepartment.email || "",
      phone: subDepartment.phone || "",
      location: subDepartment.location || "",
      status: subDepartment.status,
      totalMembers: subDepartment.totalMembers || 0,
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
    } else if (!/^[A-Z0-9]{2,20}$/i.test(formData.code)) {
      errors.code = "Code must be 2-20 alphanumeric characters"
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format"
    }

    if (formData.totalMembers !== undefined && formData.totalMembers !== null && formData.totalMembers < 0) {
      errors.totalMembers = "Total members cannot be negative"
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
      const token = localStorage.getItem("accessToken")
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers["Authorization"] = `Bearer ${token}`
      }

      const payload = {
        ...formData,
        code: formData.code?.toUpperCase(),
        totalMembers: formData.totalMembers || 0,
      }

      let response
      if (editingSubDepartment) {
        // Update
        response = await fetch(`/api/sub-departments/${editingSubDepartment.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        })
      } else {
        // Create
        response = await fetch("/api/sub-departments", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        })
      }

      if (response.ok) {
        setShowModal(false)
        fetchSubDepartments()
      } else {
        const error = await response.json()
        alert(
          `Failed to ${editingSubDepartment ? "update" : "create"} sub-department: ${error.error || error.success === false ? error.error : "Unknown error"
          }`
        )
      }
    } catch (error) {
      console.error("Error saving sub-department:", error)
      alert(`Failed to ${editingSubDepartment ? "update" : "create"} sub-department. Please try again.`)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (subDepartment: SubDepartment) => {
    if (
      !confirm(
        `Are you sure you want to delete "${subDepartment.name}"? This action cannot be undone.`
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

      let response = await fetch(`/api/sub-departments/${subDepartment.id}`, {
        method: "DELETE",
        headers,
      })

      // If token expired, try refreshing and retry once
      if (response.status === 401) {
        token = await refreshToken()
        if (token) {
          headers["Authorization"] = `Bearer ${token}`
          response = await fetch(`/api/sub-departments/${subDepartment.id}`, {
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
        fetchSubDepartments()
      } else {
        const error = await response.json()
        if (response.status !== 401) {
          alert(`Failed to delete sub-department: ${error.error || "Unknown error"}`)
        }
      }
    } catch (error) {
      console.error("Error deleting sub-department:", error)
      alert("Failed to delete sub-department. Please try again.")
    }
  }

  if (loading && subDepartments.length === 0) {
    return (
      <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-red-600 mx-auto mb-4" />
            <p className="text-muted-foreground">Loading sub-departments...</p>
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
              <FolderTree className="w-10 h-10 text-red-600" />
              Sub-Department Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Create and manage sub-departments (e.g., Development, Social Media, Marketing)
            </p>
          </div>
          <Button
            onClick={handleCreateNew}
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Sub-Department
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Sub-Departments</p>
                <p className="text-2xl font-bold text-foreground">{subDepartments.length}</p>
              </div>
              <FolderTree className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {subDepartments.filter((d) => d.status === "active").length}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold text-purple-600">
                  {subDepartments.reduce((sum, d) => sum + (d.totalMembers || 0), 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold text-gray-600">
                  {subDepartments.filter((d) => d.status === "inactive").length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-gray-600 opacity-20" />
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
                  placeholder="Search by name, code, unique ID, or head..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as SubDepartmentStatus | "all")}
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

        {/* Sub-Departments List */}
        <Card className="p-6">
          <div className="space-y-4">
            {filteredSubDepartments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                {searchQuery || statusFilter !== "all"
                  ? "No sub-departments found matching your filters"
                  : "No sub-departments found. Create your first sub-department!"}
              </p>
            ) : (
              filteredSubDepartments.map((subDept) => (
                <div
                  key={subDept.id}
                  className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                      {subDept.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-foreground text-lg">
                          {subDept.name}
                        </h3>
                        <span className="px-2 py-1 rounded text-xs font-medium border bg-indigo-100 text-indigo-700 border-indigo-200">
                          {subDept.code}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">
                          {subDept.uniqueId}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium border ${STATUS_COLORS[subDept.status]}`}
                        >
                          {STATUS_LABELS[subDept.status]}
                        </span>
                      </div>
                      {subDept.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {subDept.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                        {subDept.headOfSubDepartment && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {subDept.headOfSubDepartment}
                          </span>
                        )}
                        {subDept.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {subDept.email}
                          </span>
                        )}
                        {subDept.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {subDept.phone}
                          </span>
                        )}
                        {subDept.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {subDept.location}
                          </span>
                        )}
                        {subDept.totalMembers !== null && subDept.totalMembers !== undefined && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {subDept.totalMembers} members
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(subDept)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(subDept)}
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
                    {editingSubDepartment ? "Edit Sub-Department" : "Create New Sub-Department"}
                  </h2>
                  <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  {/* Name and Code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Sub-Department Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={formData.name || ""}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g., Development, Social Media"
                        className={formErrors.name ? "border-red-500" : ""}
                      />
                      {formErrors.name && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Sub-Department Code <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={formData.code || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, code: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g., DEV, SM"
                        className={formErrors.code ? "border-red-500" : ""}
                        maxLength={20}
                      />
                      {formErrors.code && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.code}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        2-20 alphanumeric characters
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
                      placeholder="Sub-department description..."
                      rows={3}
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground resize-none"
                    />
                  </div>

                  {/* Head of Sub-Department and Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Head of Sub-Department
                      </label>
                      {loadingCoordinators ? (
                        <div className="flex items-center gap-2 px-3 py-2 border border-border rounded-md bg-background">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Loading coordinators...</span>
                        </div>
                      ) : (
                        <>
                          <select
                            value={
                              formData.headOfSubDepartment &&
                                coordinators.some(
                                  (coord) => coord.name === formData.headOfSubDepartment
                                )
                                ? formData.headOfSubDepartment
                                : ""
                            }
                            onChange={(e) =>
                              setFormData({ ...formData, headOfSubDepartment: e.target.value || null })
                            }
                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                          >
                            <option value="">Select Coordinator</option>
                            {coordinators.map((coord) => (
                              <option key={coord.id} value={coord.name}>
                                {coord.name} {coord.email && `(${coord.email})`}
                              </option>
                            ))}
                          </select>
                          {/* Show current value if it doesn't match any coordinator */}
                          {formData.headOfSubDepartment &&
                            !coordinators.some(
                              (coord) => coord.name === formData.headOfSubDepartment
                            ) && (
                              <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
                                <p className="text-xs text-amber-800">
                                  <strong>Current Head:</strong> {formData.headOfSubDepartment}
                                </p>
                                <p className="text-xs text-amber-700 mt-1">
                                  This value doesn't match any coordinator. Please select a valid coordinator from the dropdown above.
                                </p>
                              </div>
                            )}
                        </>
                      )}
                      {coordinators.length === 0 && !loadingCoordinators && (
                        <div className="mt-2">
                          <p className="text-xs text-amber-600 font-medium mb-1">
                            ⚠️ No coordinators found.
                          </p>
                          <p className="text-xs text-muted-foreground">
                            To create a coordinator:
                          </p>
                          <ol className="text-xs text-muted-foreground mt-1 ml-4 list-decimal">
                            <li>Go to User Management</li>
                            <li>Create or edit a user</li>
                            <li>Set their role to "Coordinator"</li>
                            <li>Come back here to assign them as head of sub-department</li>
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
                            status: e.target.value as SubDepartmentStatus,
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
                        placeholder="subdept@example.com"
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

                  {/* Location and Members */}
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
                        Total Members
                      </label>
                      <Input
                        type="number"
                        value={formData.totalMembers || 0}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            totalMembers: parseInt(e.target.value) || 0,
                          })
                        }
                        min={0}
                        className={formErrors.totalMembers ? "border-red-500" : ""}
                      />
                      {formErrors.totalMembers && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.totalMembers}</p>
                      )}
                    </div>
                  </div>

                  {editingSubDepartment && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm text-muted-foreground">
                        <strong>Unique ID:</strong> {editingSubDepartment.uniqueId}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <strong>Created:</strong>{" "}
                        {new Date(editingSubDepartment.createdAt).toLocaleDateString()}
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
                    ) : editingSubDepartment ? (
                      "Update Sub-Department"
                    ) : (
                      "Create Sub-Department"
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

