"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, GraduationCap, ArrowRight } from "lucide-react"

interface Department {
    id: string
    name: string
    code: string
    description?: string
    totalStudents?: number
}

export function DepartmentsGrid() {
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await fetch("/api/departments")
                const data = await response.json()

                if (data.success) {
                    setDepartments(data.data)
                } else {
                    setError(data.error || "Failed to load departments")
                }
            } catch (err) {
                console.error("Error fetching departments:", err)
                setError("Failed to load departments")
            } finally {
                setLoading(false)
            }
        }

        fetchDepartments()
    }, [])

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#c9a227]" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center text-center">
                <div className="space-y-4">
                    <p className="text-red-400">{error}</p>
                    <Button onClick={() => window.location.reload()} variant="outline" className="border-red-500/50 text-red-400">
                        Retry
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold text-[#c9a227] font-decorative">
                    Academic Departments
                </h1>
                Explore events hosted by our various departments. Click here to view specific events.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {departments.map((dept) => (
                    <Link key={dept.id} href={`/public/events?department=${dept.code}`}>
                        <Card className="h-full group hover:scale-105 transition-all duration-300 bg-[rgba(13,19,33,0.7)] border-[#c9a227]/20 backdrop-blur-sm overflow-hidden relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-[#c9a227]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="p-6 space-y-4 relative z-10">
                                <div className="flex items-start justify-between">
                                    <div className="w-12 h-12 rounded-lg bg-[#c9a227]/10 flex items-center justify-center border border-[#c9a227]/20 group-hover:border-[#c9a227]/50 transition-colors">
                                        <GraduationCap className="w-6 h-6 text-[#c9a227]" />
                                    </div>
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#0d1321] text-[#8b7355] border border-[#c9a227]/10">
                                        {dept.code}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-[#d4c5a9] group-hover:text-[#c9a227] transition-colors mb-2">
                                        {dept.name}
                                    </h3>
                                    <p className="text-sm text-[#8b7355] line-clamp-2">
                                        {dept.description || "View all events organized by the Department of " + dept.name}
                                    </p>
                                </div>

                                <div className="pt-4 flex items-center text-[#c9a227] text-sm font-medium group-hover:translate-x-2 transition-transform duration-300">
                                    View Events <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
