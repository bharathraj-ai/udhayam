"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import {
  CreditCardIcon,
  DollarIcon,
  TrendingUpIcon,
  SearchIcon,
  EditIcon,
  EyeIcon,
  CalendarIcon,
  UsersIcon,
} from "@/lib/svg-icons"
import { UserManagement } from "@/components/portals/admin/user-management"
import { EventDetailsView } from "@/components/portals/admin/event-details-view"
import type { Event } from "@prisma/client"

const SimpleLineChart = ({
  data,
  height = 300,
}: { data: Array<{ date: string; registrations: number }>; height?: number }) => {
  const maxValue = Math.max(...data.map((d) => d.registrations))
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: 100 - (d.registrations / maxValue) * 80,
  }))

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")

  return (
    <svg viewBox="0 0 100 100" height={height} className="w-full">
      <polyline
        points={points.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        stroke="#2563eb"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      <g fontSize="3" textAnchor="middle">
        {data.map((d, i) => (
          <text key={i} x={(i / (data.length - 1)) * 100} y="98">
            {d.date.split(" ")[1]}
          </text>
        ))}
      </g>
    </svg>
  )
}

const SimpleBarChart = ({
  data,
  height = 400,
}: { data: Array<{ event: string; revenue: number }>; height?: number }) => {
  const maxValue = Math.max(...data.map((d) => d.revenue))

  return (
    <svg viewBox="0 0 100 100" height={height} className="w-full">
      {data.map((d, i) => {
        const barHeight = (d.revenue / maxValue) * 70
        const x = 10 + i * 22
        const y = 80 - barHeight

        return (
          <g key={i}>
            <rect x={x} y={y} width="18" height={barHeight} fill="#2563eb" rx="1" />
            <text x={x + 9} y="95" fontSize="2.5" textAnchor="middle" fill="#666">
              {d.event.split(" ")[0]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

const SimplePieChart = ({ data, size = 120 }: { data: Array<{ name: string; value: number }>; size?: number }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const COLORS = ["#2563eb", "#7c3aed", "#db2777", "#ea580c"]

  let currentAngle = 0
  const slices = data.map((d, i) => {
    const sliceAngle = (d.value / total) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + sliceAngle

    const radius = size / 2
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    const x1 = size / 2 + radius * Math.cos(startRad)
    const y1 = size / 2 + radius * Math.sin(startRad)
    const x2 = size / 2 + radius * Math.cos(endRad)
    const y2 = size / 2 + radius * Math.sin(endRad)

    const largeArc = sliceAngle > 180 ? 1 : 0
    const pathD = `M ${size / 2} ${size / 2} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`

    currentAngle = endAngle

    return {
      pathD,
      color: COLORS[i % COLORS.length],
      name: d.name,
      value: d.value,
      percent: ((d.value / total) * 100).toFixed(0),
    }
  })

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow">
        {slices.map((slice, i) => (
          <path key={i} d={slice.pathD} fill={slice.color} />
        ))}
      </svg>
      <div className="space-y-1 text-sm">
        {slices.map((slice, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: slice.color }} />
            <span className="text-muted-foreground">
              {slice.name}: {slice.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface DepartmentAdminDashboardProps {
  role?: string
  department?: string | null
}

export function DepartmentAdminDashboard({ role, department }: DepartmentAdminDashboardProps) {
  const router = useRouter()
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [eventSearchTerm, setEventSearchTerm] = useState("")
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null)

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/portal/auth/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const departmentEvents = department
    ? events.filter((event) => event.category === department)
    : []

  const totalRegistrations = departmentEvents.reduce((sum, event) => sum + (event.participants || 0), 0)
  const totalRevenue = departmentEvents.reduce((sum, event) => sum + Number(event.fee || 0) * (event.participants || 0), 0)

  const stats = [
    {
      label: "Department Events",
      value: departmentEvents.length.toString(),
      icon: CalendarIcon,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Total Registrations",
      value: totalRegistrations.toLocaleString(),
      icon: UsersIcon,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Department Revenue",
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: DollarIcon,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    { label: "Growth", value: "+18%", icon: TrendingUpIcon, color: "text-orange-600", bgColor: "bg-orange-50" },
  ]

  const registrationTrend = [
    { date: "Nov 10", registrations: 45 },
    { date: "Nov 11", registrations: 78 },
    { date: "Nov 12", registrations: 120 },
    { date: "Nov 13", registrations: 165 },
    { date: "Nov 14", registrations: 210 },
    { date: "Nov 15", registrations: 256 },
  ]

  const paymentStats = [
    { method: "Razorpay", count: 456, amount: 38500 },
    { method: "Direct Transfer", count: 125, amount: 6000 },
    { method: "Offline", count: 74, amount: 2500 },
  ]

  const dailyRevenue = [
    { event: "Nov 10", revenue: 4000 },
    { event: "Nov 11", revenue: 6250 },
    { event: "Nov 12", revenue: 7500 },
    { event: "Nov 13", revenue: 9100 },
    { event: "Nov 14", revenue: 10650 },
    { event: "Nov 15", revenue: 10000 },
  ]

  const eventPerformance = departmentEvents.slice(0, 4).map((event) => ({
    name: event.name,
    value: event.participants || 0,
  }))

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/events")
      const data = await response.json()
      if (data.success) {
        setEvents(data.data)
      }
    } catch (error) {
      console.error("Error fetching events:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const filteredEvents = departmentEvents.filter(
    (event) =>
      event.name.toLowerCase().includes(eventSearchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(eventSearchTerm.toLowerCase())
  )

  const recentRegistrations = [
    {
      id: 1,
      name: "Team Alpha",
      event: `${department} Workshop`,
      date: "15 Nov",
      status: "Confirmed",
      amount: 0,
      paymentMethod: "Free",
    },
    {
      id: 2,
      name: "Team Beta",
      event: `${department} Competition`,
      date: "15 Nov",
      status: "Confirmed",
      amount: 200,
      paymentMethod: "Razorpay",
    },
    {
      id: 3,
      name: "Team Gamma",
      event: `${department} Seminar`,
      date: "14 Nov",
      status: "Confirmed",
      amount: 100,
      paymentMethod: "Direct Transfer",
    },
  ]

  const filteredRegistrations = recentRegistrations.filter(
    (reg) =>
      reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.event.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleViewEvent = (eventId: number) => {
    setSelectedEventId(eventId)
  }

  return (
    <div className="flex-1 w-full">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 md:px-6 md:pt-6 w-full">
        <Image
          src="https://res.cloudinary.com/dicccbpll/image/upload/v1765427927/udhayam/images/public/udhayam-logo.avif"
          alt="UDHAYAM Logo"
          width={320}
          height={96}
          className="h-20 md:h-24 w-auto object-contain flex-shrink-0"
          priority
        />
        <div className="flex-1"></div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="flex items-center gap-2 flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
      <div className="py-8 px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Department Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage {department || "department"}-specific operations
            </p>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="registrations">Registrations</TabsTrigger>
            <TabsTrigger value="coordinators">Coordinators</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Registration Trend</h3>
                <SimpleLineChart data={registrationTrend} height={300} />
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Event Performance</h3>
                <div className="flex justify-center">
                  <SimplePieChart data={eventPerformance.length > 0 ? eventPerformance : [{ name: "No Data", value: 1 }]} size={200} />
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Recent Registrations</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 font-semibold text-foreground">Team</th>
                      <th className="text-left py-3 font-semibold text-foreground">Event</th>
                      <th className="text-left py-3 font-semibold text-foreground">Date</th>
                      <th className="text-left py-3 font-semibold text-foreground">Status</th>
                      <th className="text-right py-3 font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.slice(0, 5).map((reg) => (
                      <tr key={reg.id} className="border-b border-border hover:bg-muted transition-colors">
                        <td className="py-3 text-foreground font-medium">{reg.name}</td>
                        <td className="py-3 text-muted-foreground">{reg.event}</td>
                        <td className="py-3 text-muted-foreground">{reg.date}</td>
                        <td className="py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              reg.status === "Confirmed" ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                            }`}
                          >
                            {reg.status}
                          </span>
                        </td>
                        <td className="py-3 text-right flex gap-2 justify-end">
                          <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                            <EyeIcon className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Daily Revenue</h3>
                <SimpleBarChart data={dailyRevenue} height={300} />
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Payment Methods</h3>
                <div className="space-y-4">
                  {paymentStats.map((method, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <CreditCardIcon className="w-6 h-6 text-blue-600" />
                        <div>
                          <p className="font-semibold text-foreground">{method.method}</p>
                          <p className="text-xs text-muted-foreground">{method.count} transactions</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground">₹{method.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">
                          {((method.amount / 47000) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-6 border-2 border-green-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-green-50 p-3 rounded-lg">
                    <DollarIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Collected</p>
                    <p className="text-2xl font-bold text-foreground">₹47,000</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 border-2 border-yellow-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <CreditCardIcon className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Payments</p>
                    <p className="text-2xl font-bold text-foreground">₹1,200</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 border-2 border-blue-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <TrendingUpIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Transaction</p>
                    <p className="text-2xl font-bold text-foreground">₹72.15</p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="events" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search events..."
                  className="pl-10"
                  value={eventSearchTerm}
                  onChange={(e) => setEventSearchTerm(e.target.value)}
                />
              </div>
            </div>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading events...</div>
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {eventSearchTerm
                  ? "No events found matching your search."
                  : `No ${department || "department"} events yet.`}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEvents.map((event) => (
                  <Card key={event.id.toString()} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-foreground">{event.name}</h4>
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600">
                            {event.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-600">
                            {event.participationType || "Solo"}
                            {event.participationType === "Team" &&
                            event.minTeamMembers &&
                            event.maxTeamMembers
                              ? ` (${event.minTeamMembers}-${event.maxTeamMembers})`
                              : ""}
                          </span>
                        </div>
                        <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{event.date}</span>
                          <span>
                            {event.participants || 0}/{event.capacity} registrations
                          </span>
                          <span>₹{Number(event.fee) || 0}</span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              event.status === "Active"
                                ? "bg-green-50 text-green-600"
                                : event.status === "Completed"
                                  ? "bg-blue-50 text-blue-600"
                                  : event.status === "Cancelled"
                                    ? "bg-red-50 text-red-600"
                                    : "bg-gray-50 text-gray-600"
                            }`}
                          >
                            {event.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewEvent(event.id)}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="registrations" className="space-y-4">
            <div className="relative mb-4">
              <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by team or event..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 font-semibold text-foreground px-4">Team</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Event</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Date</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Status</th>
                    <th className="text-left py-3 font-semibold text-foreground px-4">Amount</th>
                    <th className="text-right py-3 font-semibold text-foreground px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="border-b border-border hover:bg-muted transition-colors">
                      <td className="py-3 px-4 text-foreground font-medium">{reg.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{reg.event}</td>
                      <td className="py-3 px-4 text-muted-foreground">{reg.date}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            reg.status === "Confirmed" ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-foreground">
                        {reg.amount === 0 ? "Free" : `₹${reg.amount}`}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                          <EyeIcon className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="coordinators" className="space-y-6">
            <UserManagement role={role} department={department} />
          </TabsContent>
        </Tabs>
        </div>
      </div>

      {selectedEventId && (
        <EventDetailsView eventId={selectedEventId} onClose={() => setSelectedEventId(null)} />
      )}
    </div>
  )
}

