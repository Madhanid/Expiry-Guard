import { AlertTriangle, Package, TrendingUp, Brain } from "lucide-react"
import type { Item } from "@/types"

interface StatsCardsProps {
  items: Item[]
}

export function StatsCards({ items }: StatsCardsProps) {
  const now = new Date()

  const criticalItems = items.filter((item) => {
    const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0
  }).length

  const totalItems = items.length

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)

  const aiPredictions = items.filter((item) => {
    const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30
  }).length

  const stats = [
    {
      title: "Critical Alerts",
      value: criticalItems,
      icon: AlertTriangle,
      color: "from-orange-500 to-red-600",
      shadowColor: "shadow-orange-500/50",
      iconBg: "bg-orange-500/20",
      iconColor: "text-orange-400",
    },
    {
      title: "Total Items",
      value: totalItems,
      icon: Package,
      color: "from-cyan-500 to-blue-600",
      shadowColor: "shadow-cyan-500/50",
      iconBg: "bg-cyan-500/20",
      iconColor: "text-cyan-400",
    },
    {
      title: "Total Quantity",
      value: totalQuantity.toLocaleString(),
      icon: TrendingUp,
      color: "from-emerald-500 to-green-600",
      shadowColor: "shadow-emerald-500/50",
      iconBg: "bg-emerald-500/20",
      iconColor: "text-emerald-400",
    },
    {
      title: "AI Predictions",
      value: aiPredictions,
      icon: Brain,
      color: "from-purple-500 to-pink-600",
      shadowColor: "shadow-purple-500/50",
      iconBg: "bg-purple-500/20",
      iconColor: "text-purple-400",
    },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-xl border border-slate-800/50 bg-slate-900/50 backdrop-blur-xl p-6 transition-all hover:border-cyan-500/30 hover:shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-400">{stat.title}</p>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.iconBg}`}>
                <Icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
            </div>
            <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${stat.color}`} />
          </div>
        )
      })}
    </div>
  )
}
