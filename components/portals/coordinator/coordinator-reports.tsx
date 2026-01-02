"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Download, BarChart2 } from "lucide-react"

export function CoordinatorReports() {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground">
          Download registered candidates and attendance summaries for your events.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-semibold text-foreground">Registered Candidates</h3>
              <p className="text-sm text-muted-foreground">
                Export a list of all participants registered for your events.
              </p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-center">
            <Download className="w-4 h-4 mr-2" />
            Download CSV
          </Button>
        </Card>

        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <BarChart2 className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-semibold text-foreground">Attendance Summary</h3>
              <p className="text-sm text-muted-foreground">
                Get attendance numbers and present/absent breakdowns.
              </p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-center">
            <Download className="w-4 h-4 mr-2" />
            Export Attendance
          </Button>
        </Card>
      </div>
    </div>
  )
}










