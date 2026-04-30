"use client"

import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Package,
  Bell,
  Calendar,
  Camera,
  Brain,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Warehouse,
  BellRing,
} from "lucide-react"
import type { ViewType } from "@/types"

interface SidebarProps {
  currentView: ViewType
  onViewChange: (view: ViewType) => void
  isOpen: boolean
  onToggle: () => void
}

const menuItems = [
  { view: "dashboard" as ViewType, icon: LayoutDashboard, label: "Dashboard" },
  { view: "products" as ViewType, icon: Package, label: "Products" },
  { view: "inventory" as ViewType, icon: Warehouse, label: "Inventory" }, // Added inventory menu item
  { view: "alerts" as ViewType, icon: Bell, label: "Alerts" },
  { view: "notifications" as ViewType, icon: BellRing, label: "Notifications" }, // Added notifications menu item
  { view: "calendar" as ViewType, icon: Calendar, label: "Calendar" },
  { view: "scanner" as ViewType, icon: Camera, label: "Scanner" },
  { view: "insights" as ViewType, icon: Brain, label: "AI Insights" },
  { view: "reports" as ViewType, icon: BarChart3, label: "Reports" },
  { view: "settings" as ViewType, icon: Settings, label: "Settings" },
]

export function Sidebar({ currentView, onViewChange, isOpen, onToggle }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white/90 backdrop-blur-xl border-r border-rose-200/50 transition-all duration-300 z-20 shadow-[0_0_40px_rgba(253,164,175,0.15)] ${
        isOpen ? "w-64" : "w-16"
      }`}
    >
      <div className="p-4 border-b border-rose-200/50 flex items-center justify-between">
        {isOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-gray-900 text-lg">Smart Expiry</h1>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="text-rose-500 hover:text-rose-600 hover:bg-rose-100"
        >
          {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </Button>
      </div>

      <nav className="p-2 space-y-1">
        {menuItems.map((item) => (
          <Button
            key={item.view}
            variant="ghost"
            onClick={() => onViewChange(item.view)}
            className={`w-full justify-start gap-3 text-gray-700 hover:text-rose-600 hover:bg-rose-50 ${
              currentView === item.view ? "bg-rose-100 text-rose-600" : ""
            } ${!isOpen && "justify-center"}`}
          >
            <item.icon className="w-5 h-5" />
            {isOpen && <span>{item.label}</span>}
          </Button>
        ))}
      </nav>

      {isOpen && (
        <div className="absolute bottom-4 left-4 right-4 p-3 rounded-lg bg-gradient-to-br from-rose-100 to-pink-100 border border-rose-200">
          <p className="text-xs text-rose-700 font-semibold">AI Monitoring Active</p>
          <p className="text-xs text-gray-600 mt-1">Tracking 247 items</p>
        </div>
      )}
    </aside>
  )
}
