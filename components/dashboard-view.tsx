"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, Package, AlertTriangle, Clock, Bell } from "lucide-react"
import type { Item } from "@/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { AddProductDialog } from "@/components/add-product-dialog"

interface DashboardViewProps {
  items: Item[]
  onAddItem: (item: Omit<Item, "id" | "addedDate">) => void
  onDeleteItem: (id: string) => void
}

export function DashboardView({ items, onAddItem }: DashboardViewProps) {
  const [showQuickAdd, setShowQuickAdd] = useState(false)

  const today = new Date()
  const expired = items.filter((item) => item.expiryDate < today).length
  const expiringSoon = items.filter((item) => {
    const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days > 0 && days <= 7
  }).length
  const critical = items.filter((item) => {
    const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days <= 3 && days > 0
  }).length

  const sectorData = [
    { name: "Medical", value: items.filter((i) => i.sector === "medical").length, color: "#fda4af" },
    { name: "Industry", value: items.filter((i) => i.sector === "industry").length, color: "#fbbf24" },
    { name: "Supermarket", value: items.filter((i) => i.sector === "supermarket").length, color: "#a78bfa" },
  ]

  const expiryTrend = [
    { month: "Jan", expired: 12 },
    { month: "Feb", expired: 8 },
    { month: "Mar", expired: 15 },
    { month: "Apr", expired: 6 },
    { month: "May", expired: 10 },
    { month: "Jun", expired: 14 },
  ]

  const recentAlerts = items
    .map((item) => {
      const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return { ...item, daysUntilExpiry: days }
    })
    .filter((item) => item.daysUntilExpiry <= 7 && item.daysUntilExpiry >= 0)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
    .slice(0, 5)

  return (
    <>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
            <p className="text-gray-600">Monitor your inventory expiry in real-time</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowQuickAdd(true)}
              className="bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white gap-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Quick Add
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 hover:border-rose-300 transition-all hover:shadow-[0_0_40px_rgba(253,164,175,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Products</p>
                <p className="text-3xl font-bold text-gray-900">{items.length}</p>
              </div>
              <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-rose-500" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className="h-2 flex-1 bg-rose-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-rose-400 to-pink-500" style={{ width: "75%" }} />
              </div>
              <span className="text-xs text-gray-600">75%</span>
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-red-200 hover:border-red-300 transition-all hover:shadow-[0_0_40px_rgba(239,68,68,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Expired Items</p>
                <p className="text-3xl font-bold text-red-600">{expired}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-4">Requires immediate action</p>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-amber-200 hover:border-amber-300 transition-all hover:shadow-[0_0_40px_rgba(251,191,36,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Expiring Soon</p>
                <p className="text-3xl font-bold text-amber-600">{expiringSoon}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-4">Within 7 days</p>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-purple-200 hover:border-purple-300 transition-all hover:shadow-[0_0_40px_rgba(167,139,250,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Critical Alerts</p>
                <p className="text-3xl font-bold text-purple-600">{critical}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Bell className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-4">Within 3 days</p>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expiry Trend (6 Months)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={expiryTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#fecdd3" />
                <XAxis dataKey="month" stroke="#f43f5e" />
                <YAxis stroke="#f43f5e" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #fda4af", borderRadius: "8px" }}
                  labelStyle={{ color: "#f43f5e" }}
                />
                <Bar dataKey="expired" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fda4af" />
                    <stop offset="100%" stopColor="#f9a8d4" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sector Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={sectorData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sectorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #fda4af" }}
                  labelStyle={{ color: "#fda4af" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
              {sectorData.map((sector) => (
                <div key={sector.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: sector.color }} />
                  <span className="text-sm text-gray-700">{sector.name}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Today's Alerts */}
        <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Critical Alerts</h3>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between p-4 rounded-lg bg-rose-50/50 border border-rose-200 hover:border-rose-300 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      alert.daysUntilExpiry <= 1
                        ? "bg-red-500"
                        : alert.daysUntilExpiry <= 3
                          ? "bg-amber-500"
                          : "bg-yellow-500"
                    }`}
                  />
                  <div>
                    <p className="text-gray-900 font-medium">{alert.name}</p>
                    <p className="text-sm text-gray-600">
                      {alert.sector} • {alert.location}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-gray-900 font-semibold">{alert.daysUntilExpiry} days</p>
                  <p className="text-xs text-gray-600">until expiry</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Add Dialog */}
      <AddProductDialog open={showQuickAdd} onOpenChange={setShowQuickAdd} onAddProduct={onAddItem} />
    </>
  )
}
