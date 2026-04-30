"use client"

import { Button } from "@/components/ui/button"
import { Plus, Activity } from "lucide-react"
import type { Sector } from "@/types"

interface DashboardHeaderProps {
  selectedSector: Sector | "all"
  onSectorChange: (sector: Sector | "all") => void
  onAddItem: () => void
}

export function DashboardHeader({ selectedSector, onSectorChange, onAddItem }: DashboardHeaderProps) {
  const sectors: { value: Sector | "all"; label: string }[] = [
    { value: "all", label: "All Sectors" },
    { value: "medical", label: "Medical" },
    { value: "industry", label: "Industry" },
    { value: "supermarket", label: "Supermarket" },
  ]

  return (
    <header className="border-b border-cyan-500/20 bg-slate-950/50 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/50">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">AI Expiry Alert System</h1>
              <p className="text-sm text-cyan-300">Smart monitoring for critical assets</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2 rounded-lg bg-slate-900/50 p-1">
              {sectors.map((sector) => (
                <button
                  key={sector.value}
                  onClick={() => onSectorChange(sector.value)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedSector === sector.value
                      ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/50"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  }`}
                >
                  {sector.label}
                </button>
              ))}
            </div>

            <Button
              onClick={onAddItem}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-lg shadow-cyan-500/50"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
