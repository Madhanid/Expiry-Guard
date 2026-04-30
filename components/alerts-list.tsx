import { AlertTriangle, Clock, Info, Sparkles } from "lucide-react"
import type { Item, Alert, AlertLevel } from "@/types"

interface AlertsListProps {
  items: Item[]
}

export function AlertsList({ items }: AlertsListProps) {
  const generateAlerts = (): Alert[] => {
    const now = new Date()
    const alerts: Alert[] = []

    items.forEach((item) => {
      const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

      let level: AlertLevel | null = null
      let message = ""
      let aiPrediction = ""

      if (daysUntilExpiry < 0) {
        level = "critical"
        message = `EXPIRED ${Math.abs(daysUntilExpiry)} days ago`
        aiPrediction = "Immediate removal required. Risk of contamination or malfunction."
      } else if (daysUntilExpiry <= 7) {
        level = "critical"
        message = `Expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? "s" : ""}`
        aiPrediction = "Critical action needed. Schedule immediate replacement or disposal."
      } else if (daysUntilExpiry <= 14) {
        level = "warning"
        message = `Expires in ${daysUntilExpiry} days`
        aiPrediction = "Plan for replacement. Consider ordering new stock."
      } else if (daysUntilExpiry <= 30) {
        level = "info"
        message = `Expires in ${daysUntilExpiry} days`
        aiPrediction = "Monitor closely. Optimal time to plan procurement."
      }

      if (level) {
        alerts.push({
          id: item.id,
          itemId: item.id,
          itemName: item.name,
          sector: item.sector,
          level,
          message,
          daysUntilExpiry,
          aiPrediction,
        })
      }
    })

    return alerts.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
  }

  const alerts = generateAlerts()

  const getAlertIcon = (level: AlertLevel) => {
    switch (level) {
      case "critical":
        return AlertTriangle
      case "warning":
        return Clock
      case "info":
        return Info
    }
  }

  const getAlertColors = (level: AlertLevel) => {
    switch (level) {
      case "critical":
        return {
          bg: "bg-red-500/10",
          border: "border-red-500/30",
          text: "text-red-400",
          iconBg: "bg-red-500/20",
          gradient: "from-red-500 to-orange-600",
        }
      case "warning":
        return {
          bg: "bg-orange-500/10",
          border: "border-orange-500/30",
          text: "text-orange-400",
          iconBg: "bg-orange-500/20",
          gradient: "from-orange-500 to-yellow-600",
        }
      case "info":
        return {
          bg: "bg-blue-500/10",
          border: "border-blue-500/30",
          text: "text-blue-400",
          iconBg: "bg-blue-500/20",
          gradient: "from-blue-500 to-cyan-600",
        }
    }
  }

  const getSectorBadge = (sector: string) => {
    const colors = {
      medical: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      industry: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
      supermarket: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    }
    return colors[sector as keyof typeof colors]
  }

  if (alerts.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/50 bg-slate-900/50 backdrop-blur-xl p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 mx-auto mb-4">
          <Info className="h-8 w-8 text-emerald-400" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">All Clear!</h3>
        <p className="text-slate-400">No urgent alerts at this time.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-white">Smart Alerts</h2>
        <div className="flex items-center gap-2 rounded-lg bg-purple-500/20 px-3 py-1 border border-purple-500/30">
          <Sparkles className="h-4 w-4 text-purple-400" />
          <span className="text-sm font-medium text-purple-300">AI-Powered</span>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => {
          const Icon = getAlertIcon(alert.level)
          const colors = getAlertColors(alert.level)

          return (
            <div
              key={alert.id}
              className={`group relative overflow-hidden rounded-xl border ${colors.border} ${colors.bg} backdrop-blur-xl p-4 transition-all hover:shadow-lg`}
            >
              <div className="flex gap-4">
                <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${colors.iconBg}`}>
                  <Icon className={`h-6 w-6 ${colors.text}`} />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-white">{alert.itemName}</h3>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${colors.text}`}>{alert.message}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-xs font-medium ${getSectorBadge(alert.sector)}`}
                        >
                          {alert.sector}
                        </span>
                      </div>
                    </div>
                  </div>

                  {alert.aiPrediction && (
                    <div className="flex gap-2 rounded-lg bg-slate-950/50 p-3 border border-slate-700/50">
                      <Sparkles className="h-4 w-4 text-purple-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-300">
                        <span className="font-medium text-purple-300">AI Insight:</span> {alert.aiPrediction}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${colors.gradient}`} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
