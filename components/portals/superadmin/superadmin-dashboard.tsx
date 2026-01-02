"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Users, Calendar, BarChart3, Settings, FileText, Loader2 } from "lucide-react"
import type { SuperAdminPage } from "@/types/superadmin"

interface SuperAdminDashboardProps {
  onNavigate?: (page: SuperAdminPage) => void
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

export function SuperAdminDashboard({ onNavigate }: SuperAdminDashboardProps) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/users/all?page=1&limit=10")
        if (response.ok) {
          const result = await response.json()
          setUsers(result.data || [])
        } else {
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
  return (
    <div className="flex-1 py-8 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
              <Shield className="w-10 h-10 text-red-600" />
              Super Admin Portal
            </h1>
            <p className="text-muted-foreground mt-2">
              Welcome to the Super Admin Dashboard. Full system access and control.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                <p className="text-3xl font-bold text-foreground">1,234</p>
              </div>
              <Users className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Events</p>
                <p className="text-3xl font-bold text-foreground">45</p>
              </div>
              <Calendar className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">System Health</p>
                <p className="text-3xl font-bold text-green-600">98%</p>
              </div>
              <BarChart3 className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Active Admins</p>
                <p className="text-3xl font-bold text-foreground">12</p>
              </div>
              <Shield className="w-8 h-8 text-red-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button className="h-auto flex-col items-start p-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200">
              <Shield className="w-6 h-6 mb-2" />
              <span className="font-semibold">Manage Admins</span>
              <span className="text-xs text-red-600 mt-1">Control user roles</span>
            </Button>
            <Button
              className="h-auto flex-col items-start p-4 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
              onClick={() => onNavigate?.("user-management")}
            >
              <Users className="w-6 h-6 mb-2" />
              <span className="font-semibold">User Management</span>
              <span className="text-xs text-purple-600 mt-1">View all users</span>
            </Button>
            <Button className="h-auto flex-col items-start p-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
              <Settings className="w-6 h-6 mb-2" />
              <span className="font-semibold">System Settings</span>
              <span className="text-xs text-blue-600 mt-1">Configure system</span>
            </Button>
            <Button className="h-auto flex-col items-start p-4 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200">
              <FileText className="w-6 h-6 mb-2" />
              <span className="font-semibold">Reports & Analytics</span>
              <span className="text-xs text-green-600 mt-1">View all reports</span>
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">All Users</h2>
            <Button
              variant="outline"
              onClick={() => onNavigate?.("user-management")}
              className="text-sm"
            >
              View All
            </Button>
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
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${user.status === "active"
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

