"use client"

import { useState, useEffect, useCallback } from "react"
import { useToast } from "@/components/ui/use-toast"
import { Sidebar } from "@/components/sidebar"
import { DashboardView } from "@/components/dashboard-view"
import { ProductsView } from "@/components/products-view"
import { AlertsView } from "@/components/alerts-view"
import { CalendarView } from "@/components/calendar-view"
import { CameraScannerView } from "@/components/camera-scanner-view"
import { AIInsightsView } from "@/components/ai-insights-view"
import { ReportsView } from "@/components/reports-view"
import { SettingsView } from "@/components/settings-view"
import { InventoryManagementView } from "@/components/inventory-management-view"
import { NotificationsManagement } from "@/components/notifications-management"
import { ThreeDBG } from "@/components/three-d-bg"
import { db } from "@/lib/database"
import { emailService } from "@/lib/email-service"
import { notificationService } from "@/lib/notification-service"
import type { Item, ViewType } from "@/types"

export default function Home() {
  const [items, setItems] = useState<Item[]>([
    {
      id: "1",
      name: "Amoxicillin 500mg",
      sector: "medical",
      category: "Medicine",
      expiryDate: new Date("2025-12-20"),
      quantity: 150,
      batchNumber: "MED-2024-001",
      location: "Pharmacy Wing A",
      storageType: "shelf",
      supplier: "MedSupply Co.",
      addedDate: new Date("2024-01-15"),
      image: "/medicine-bottle.jpg",
    },
    {
      id: "2",
      name: "Hydraulic Oil HD-68",
      sector: "industry",
      category: "Industrial",
      expiryDate: new Date("2025-12-18"),
      quantity: 500,
      batchNumber: "IND-2024-089",
      location: "Warehouse B3",
      storageType: "shelf",
      supplier: "Industrial Solutions Ltd",
      addedDate: new Date("2024-03-10"),
      image: "/industrial-oil-barrel.jpg",
    },
    {
      id: "3",
      name: "Organic Milk 2%",
      sector: "supermarket",
      category: "Food",
      expiryDate: new Date("2025-12-22"),
      quantity: 80,
      batchNumber: "SUP-2025-445",
      location: "Dairy Section",
      storageType: "fridge",
      supplier: "Fresh Farms Dairy",
      addedDate: new Date("2025-12-10"),
      image: "/milk-carton.png",
    },
    {
      id: "4",
      name: "Insulin Vials",
      sector: "medical",
      category: "Medicine",
      expiryDate: new Date("2025-12-17"),
      quantity: 45,
      batchNumber: "MED-2024-156",
      location: "Cold Storage Unit 2",
      storageType: "fridge",
      supplier: "PharmaCare Inc",
      addedDate: new Date("2024-06-20"),
      image: "/insulin-vials.jpg",
    },
    {
      id: "5",
      name: "Industrial Lubricant",
      sector: "industry",
      category: "Industrial",
      expiryDate: new Date("2026-03-15"),
      quantity: 200,
      batchNumber: "IND-2024-234",
      location: "Supply Room 1",
      storageType: "shelf",
      supplier: "TechOil Corp",
      addedDate: new Date("2024-08-01"),
      image: "/lubricant-container.jpg",
    },
    {
      id: "6",
      name: "Fresh Strawberries",
      sector: "supermarket",
      category: "Food",
      expiryDate: new Date("2025-12-19"),
      quantity: 120,
      batchNumber: "SUP-2025-892",
      location: "Produce Section",
      storageType: "fridge",
      supplier: "Berry Best Farms",
      addedDate: new Date("2025-12-15"),
      image: "/ripe-strawberries.png",
    },
  ])

  const [currentView, setCurrentView] = useState<ViewType>("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Fetch items from database - with real-time refresh
  const fetchItems = useCallback(async () => {
    try {
      console.log('[Smart Expiry] Fetching items...')
      const storedItems = await db.getItems()
      if (storedItems.length > 0) {
        console.log('[Smart Expiry] Loaded', storedItems.length, 'items from database')
        setItems(storedItems)
      } else {
        console.log('[Smart Expiry] No items found in database, using default sample data')
        // Keep the default sample data from useState
        // Optionally save to localStorage for persistence
        try {
          localStorage.setItem('items', JSON.stringify(items))
          console.log('[Smart Expiry] Sample data saved to localStorage')
        } catch (e) {
          console.error('[Smart Expiry] Error saving to localStorage:', e)
        }
      }
    } catch (error) {
      console.error('[Smart Expiry] Error fetching items:', error)
      // Keep the default sample data - no need to change state
    }
  }, [items])

  useEffect(() => {
    // Initial fetch
    fetchItems()

    // Real-time interval - refresh every 30 seconds for live updates
    // Only run when backend is accessible
    const checkInterval = setInterval(
      async () => {
        try {
          console.log("[Smart Expiry] Running scheduled expiry check...")
          const currentItems = await db.getItems()
          if (currentItems.length > 0) {
            setItems(currentItems)
            await emailService.sendBatchExpiryAlerts(currentItems)
            await notificationService.generateExpiryNotifications(currentItems)
          }
        } catch (intervalError) {
          console.warn('[Smart Expiry] Interval check failed (backend may be down):', intervalError)
          // Silently fail - don't break the app
        }
      },
      30 * 1000, // 30 seconds for real-time feel
    )

    return () => clearInterval(checkInterval)
  }, [fetchItems])

  const { toast } = useToast()
  
  const addItem = async (item: Omit<Item, "id" | "addedDate">) => {
    try {
      console.log("[Smart Expiry] Adding item:", item)
      const newItem: Item = {
        ...item,
        id: Date.now().toString(),
        addedDate: new Date(),
      }
      await db.addItem(newItem)
      const updatedItems = await db.getItems()
      console.log("[Smart Expiry] Item added. Total items:", updatedItems.length)
      setItems(updatedItems)
      toast({
        title: "Success",
        description: "Item added to inventory."
      })
    } catch (error) {
      console.error("[Smart Expiry] Add failed:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add item."
      })
    }
  }

  const updateItem = async (id: string, updates: Partial<Item>) => {
    try {
      const result = await db.updateItem(id, updates)
      if (result) {
        const updatedItems = await db.getItems()
        setItems(updatedItems)
        toast({
          title: "Success",
          description: "Item updated."
        })
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Item not found for update."
        })
      }
    } catch (error) {
      console.error("[Smart Expiry] Update failed:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update item."
      })
    }
  }

  const deleteItem = async (id: string) => {
    try {
      const success = await db.deleteItem(id)
      if (success) {
        const updatedItems = await db.getItems()
        setItems(updatedItems)
        toast({
          title: "Success",
          description: "Item deleted."
        })
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Delete failed or item not found."
        })
      }
    } catch (error) {
      console.error("[Smart Expiry] Delete failed:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete item."
      })
    }
  }

  const refreshItems = async () => {
    const updatedItems = await db.getItems()
    setItems(updatedItems)
  }

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardView items={items} onAddItem={addItem} onDeleteItem={deleteItem} />
      case "products":
        return <ProductsView items={items} onAddItem={addItem} onUpdateItem={updateItem} onDeleteItem={deleteItem} />
      case "inventory":
        return <InventoryManagementView items={items} onRefresh={refreshItems} />
      case "alerts":
        return <AlertsView items={items} />
      case "notifications":
        return <NotificationsManagement />
      case "calendar":
        return <CalendarView items={items} />
      case "scanner":
        return <CameraScannerView onAddItem={addItem} />
      case "insights":
        return <AIInsightsView items={items} />
      case "reports":
        return <ReportsView items={items} />
      case "settings":
        return <SettingsView />
      default:
        return <DashboardView items={items} onAddItem={addItem} onDeleteItem={deleteItem} />
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-white">
      <ThreeDBG />

      <div className="relative z-10 flex">
        <Sidebar
          currentView={currentView}
          onViewChange={setCurrentView}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>{renderView()}</main>
      </div>
    </div>
  )
}
