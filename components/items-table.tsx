"use client"

import { Trash2, MapPin, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Item } from "@/types"

interface ItemsTableProps {
  items: Item[]
  onDeleteItem: (id: string) => void
}

export function ItemsTable({ items, onDeleteItem }: ItemsTableProps) {
  const getSectorColor = (sector: string) => {
    const colors = {
      medical: "text-purple-400 bg-purple-500/10",
      industry: "text-cyan-400 bg-cyan-500/10",
      supermarket: "text-emerald-400 bg-emerald-500/10",
    }
    return colors[sector as keyof typeof colors]
  }

  const getDaysUntilExpiry = (expiryDate: Date) => {
    const now = new Date()
    const days = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return days
  }

  const getExpiryColor = (days: number) => {
    if (days < 0) return "text-red-400 font-semibold"
    if (days <= 7) return "text-orange-400 font-semibold"
    if (days <= 14) return "text-yellow-400"
    if (days <= 30) return "text-blue-400"
    return "text-emerald-400"
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Inventory Items</h2>

      <div className="rounded-xl border border-slate-800/50 bg-slate-900/50 backdrop-blur-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800/50 bg-slate-950/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Item Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Sector</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Batch Number</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Quantity</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Location</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Expiry Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Days Left</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const daysLeft = getDaysUntilExpiry(item.expiryDate)
                return (
                  <tr key={item.id} className="border-b border-slate-800/30 transition-colors hover:bg-slate-800/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20">
                          <Package className="h-5 w-5 text-cyan-400" />
                        </div>
                        <span className="font-medium text-white">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${getSectorColor(item.sector)}`}
                      >
                        {item.sector}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{item.batchNumber}</td>
                    <td className="px-6 py-4 text-sm font-medium text-white">{item.quantity.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <MapPin className="h-4 w-4" />
                        {item.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{item.expiryDate.toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-medium ${getExpiryColor(daysLeft)}`}>
                        {daysLeft < 0 ? `Expired ${Math.abs(daysLeft)}d ago` : `${daysLeft} days`}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteItem(item.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
