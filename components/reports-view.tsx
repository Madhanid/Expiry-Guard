"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText, TrendingUp } from "lucide-react"
import type { Item } from "@/types"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { exportToCSV, exportToPDF } from "@/lib/export-utils"

interface ReportsViewProps {
  items: Item[]
}

export function ReportsView({ items }: ReportsViewProps) {
  const wastageData = [
    { month: "Jul", medical: 8, industry: 12, supermarket: 15 },
    { month: "Aug", medical: 5, industry: 10, supermarket: 12 },
    { month: "Sep", medical: 12, industry: 8, supermarket: 18 },
    { month: "Oct", medical: 6, industry: 15, supermarket: 10 },
    { month: "Nov", medical: 9, industry: 7, supermarket: 14 },
    { month: "Dec", medical: 4, industry: 11, supermarket: 8 },
  ]

  const categoryData = [
    { category: "Medicine", count: items.filter((i) => i.category === "Medicine").length },
    { category: "Food", count: items.filter((i) => i.category === "Food").length },
    { category: "Industrial", count: items.filter((i) => i.category === "Industrial").length },
  ]

  const handleExportCSV = () => {
    exportToCSV(items, `report-${new Date().toISOString().split("T")[0]}.csv`)
  }

  const handleExportPDF = () => {
    exportToPDF(items, "Comprehensive Analytics Report")
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
          <p className="text-gray-600">Comprehensive inventory analysis</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="bg-white border-rose-200 text-gray-700 hover:bg-rose-50 gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={handleExportPDF}
            className="bg-white border-rose-200 text-gray-700 hover:bg-rose-50 gap-2"
          >
            <FileText className="w-4 h-4" />
            Generate PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-rose-500" />
            <p className="text-sm text-gray-600">Total Inventory Value</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">$45,230</p>
          <p className="text-xs text-green-600 mt-2">+12% from last month</p>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            <p className="text-sm text-gray-600">Monthly Wastage</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">$1,840</p>
          <p className="text-xs text-red-600 mt-2">-8% from last month</p>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <p className="text-sm text-gray-600">Items Saved by AI</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">127</p>
          <p className="text-xs text-emerald-600 mt-2">Worth $8,450</p>
        </Card>
      </div>

      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Wastage Trend by Sector</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={wastageData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #fda4af" }}
              labelStyle={{ color: "#111827" }}
            />
            <Legend />
            <Line type="monotone" dataKey="medical" stroke="#f43f5e" strokeWidth={2} />
            <Line type="monotone" dataKey="industry" stroke="#fb923c" strokeWidth={2} />
            <Line type="monotone" dataKey="supermarket" stroke="#a855f7" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="category" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #fda4af" }}
              labelStyle={{ color: "#111827" }}
            />
            <Bar dataKey="count" fill="url(#categoryGradient)" radius={[8, 8, 0, 0]} />
            <defs>
              <linearGradient id="categoryGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
