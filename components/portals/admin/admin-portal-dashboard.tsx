"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Calendar, DollarSign, TrendingUp, FileText, Settings, LayoutDashboard, Loader2 } from "lucide-react"
import type { AdminPage } from "@/app/portal/admin/page"

interface AdminPortalDashboardProps {
  onNavigate?: (page: AdminPage) => void
  role?: string
  department?: string | null
}

interface User {
  id: number
  name: string
  email: string
  phone: string
  role: string
  department?: string
  status: "active" | "inactive"
  joinDate: string
}

export function AdminPortalDashboard({ onNavigate, role, department }: AdminPortalDashboardProps) {
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filterDepartment, setFilterDepartment] = useState<string>("all")
  const abortControllerRef = useRef<AbortController | null>(null)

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
        page: "1",
        limit: "10",
        department: filterDepartment === "all" ? "all" : filterDepartment,
      })

      const response = await fetch(`/api/users/all?${params.toString()}`, {
        signal: abortController.signal,
      })

      if (response.ok) {
        const result = await response.json()
        setUsers(result.data || [])
      } else {
        setUsers([])
      }
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Error fetching users:", error)
        setUsers([])
      }
    } finally {
      if (!abortController.signal.aborted) {
        setLoading(false)
      }
    }
  }, [filterDepartment])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  useEffect(() => {
    fetchUsers()

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchUsers])
  const isDepartmentAdmin = role === "department_admin"
  const portalTitle = isDepartmentAdmin ? "Department Admin Portal" : "Admin Portal"
  const welcomeText = isDepartmentAdmin
    ? `Welcome to the Department Admin Dashboard. Manage ${department || "department"}-specific events, registrations, and coordinators.`
    : "Welcome to the Admin Dashboard. Manage events, registrations, and users."

  return (
    <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
              <Users className="w-10 h-10 text-purple-600" />
              {portalTitle}
            </h1>
            <p className="text-muted-foreground mt-2">{welcomeText}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Events</p>
                <p className="text-3xl font-bold text-foreground">45</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Registrations</p>
                <p className="text-3xl font-bold text-foreground">2,456</p>
              </div>
              <Users className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-green-600">₹95,000</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Growth Rate</p>
                <p className="text-3xl font-bold text-orange-600">+28%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Button className="h-auto flex-col items-start p-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
              <Calendar className="w-6 h-6 mb-2" />
              <span className="font-semibold">Manage Events</span>
              <span className="text-xs text-blue-600 mt-1">Create & edit events</span>
            </Button>
            <Button className="h-auto flex-col items-start p-4 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200">
              <Users className="w-6 h-6 mb-2" />
              <span className="font-semibold">Manage Users</span>
              <span className="text-xs text-purple-600 mt-1">View all users</span>
            </Button>
            <Button className="h-auto flex-col items-start p-4 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200">
              <DollarSign className="w-6 h-6 mb-2" />
              <span className="font-semibold">Payment Reports</span>
              <span className="text-xs text-green-600 mt-1">View transactions</span>
            </Button>
            <Button className="h-auto flex-col items-start p-4 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200">
              <FileText className="w-6 h-6 mb-2" />
              <span className="font-semibold">Analytics</span>
              <span className="text-xs text-orange-600 mt-1">View insights</span>
            </Button>
            <Button 
              className="h-auto flex-col items-start p-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
              onClick={() => onNavigate?.("dashboard")}
            >
              <LayoutDashboard className="w-6 h-6 mb-2" />
              <span className="font-semibold">Full Dashboard</span>
              <span className="text-xs text-indigo-600 mt-1">Complete admin view</span>
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h2 className="text-2xl font-bold text-foreground">All Users</h2>
            <div className="flex items-center gap-3">
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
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
              <Button
                variant="outline"
                onClick={() => onNavigate?.("dashboard")}
                className="text-sm"
              >
                View All
              </Button>
            </div>
              </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 font-semibold text-foreground px-4">Name</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Email</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Role</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Department</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-border hover:bg-muted transition-colors">
                      <td className="py-3 px-4 font-medium text-foreground">{user.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{user.email}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-600">
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{user.department || "-"}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            user.status === "active"
                              ? "bg-green-50 text-green-600"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No users found</div>
          )}
        </Card>
      </div>
    </div>
  )
}

