import type {
  Item,
  StockTransaction,
  StockAlert,
  Supplier,
  Location,
  UsagePattern,
  RestockRecommendation,
} from "@/types"
import { db } from "./database"

class InventoryService {
  private readonly TRANSACTIONS_KEY = "expiry_transactions"
  private readonly STOCK_ALERTS_KEY = "expiry_stock_alerts"
  private readonly SUPPLIERS_KEY = "expiry_suppliers"
  private readonly LOCATIONS_KEY = "expiry_locations"
  private readonly USAGE_PATTERNS_KEY = "expiry_usage_patterns"

  // Stock Transactions
  async recordTransaction(transaction: Omit<StockTransaction, "id" | "timestamp">): Promise<StockTransaction> {
    const transactions = await this.getTransactions()
    const newTransaction: StockTransaction = {
      ...transaction,
      id: Date.now().toString(),
      timestamp: new Date(),
    }
    transactions.push(newTransaction)
    if (typeof window !== "undefined") {
      localStorage.setItem(this.TRANSACTIONS_KEY, JSON.stringify(transactions))
    }

    // Update item quantity
    await db.updateItem(transaction.itemId, {
      quantity: transaction.afterQuantity,
    })

    // Check for low stock alerts
    await this.checkStockLevels(transaction.itemId)

    return newTransaction
  }

  async getTransactions(itemId?: string): Promise<StockTransaction[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.TRANSACTIONS_KEY)
    if (!data) return []
    const transactions = JSON.parse(data).map((t: any) => ({
      ...t,
      timestamp: new Date(t.timestamp),
    }))
    return itemId ? transactions.filter((t: StockTransaction) => t.itemId === itemId) : transactions
  }

  // Auto Stock Deduction
  async deductStock(
    itemId: string,
    quantity: number,
    type: "usage" | "sale",
    reason: string,
    performedBy = "System",
  ): Promise<{ success: boolean; message: string }> {
    const items = await db.getItems()
    const item = items.find((i) => i.id === itemId)

    if (!item) {
      return { success: false, message: "Item not found" }
    }

    if (item.quantity < quantity) {
      return { success: false, message: `Insufficient stock. Available: ${item.quantity}` }
    }

    await this.recordTransaction({
      itemId,
      type,
      quantity: -quantity,
      beforeQuantity: item.quantity,
      afterQuantity: item.quantity - quantity,
      location: item.location,
      reason,
      performedBy,
    })

    return { success: true, message: `Successfully deducted ${quantity} units` }
  }

  // Stock Alerts Management
  async checkStockLevels(itemId: string): Promise<void> {
    const items = await db.getItems()
    const item = items.find((i) => i.id === itemId)
    if (!item) return

    const alerts = await this.getStockAlerts()
    const lowStockThreshold = 10 // Configurable threshold

    // Remove existing alerts for this item
    const filteredAlerts = alerts.filter((a) => a.itemId !== itemId || a.resolved)

    // Check for low stock
    if (item.quantity === 0) {
      filteredAlerts.push({
        id: Date.now().toString(),
        itemId: item.id,
        type: "out-of-stock",
        threshold: 0,
        currentValue: item.quantity,
        severity: "critical",
        message: `${item.name} is out of stock!`,
        createdAt: new Date(),
        resolved: false,
      })
    } else if (item.quantity <= lowStockThreshold) {
      filteredAlerts.push({
        id: Date.now().toString(),
        itemId: item.id,
        type: "low-stock",
        threshold: lowStockThreshold,
        currentValue: item.quantity,
        severity: item.quantity <= 5 ? "high" : "medium",
        message: `${item.name} is running low (${item.quantity} units remaining)`,
        createdAt: new Date(),
        resolved: false,
      })
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.STOCK_ALERTS_KEY, JSON.stringify(filteredAlerts))
    }
  }

  async getStockAlerts(includeResolved = false): Promise<StockAlert[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.STOCK_ALERTS_KEY)
    if (!data) return []
    const alerts = JSON.parse(data).map((a: any) => ({
      ...a,
      createdAt: new Date(a.createdAt),
    }))
    return includeResolved ? alerts : alerts.filter((a: StockAlert) => !a.resolved)
  }

  async resolveAlert(alertId: string): Promise<void> {
    const alerts = await this.getStockAlerts(true)
    const alert = alerts.find((a) => a.id === alertId)
    if (alert) {
      alert.resolved = true
      if (typeof window !== "undefined") {
        localStorage.setItem(this.STOCK_ALERTS_KEY, JSON.stringify(alerts))
      }
    }
  }

  // Suppliers Management
  async getSuppliers(): Promise<Supplier[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.SUPPLIERS_KEY)
    if (!data) {
      // Initialize with sample suppliers
      const defaultSuppliers: Supplier[] = [
        {
          id: "sup-1",
          name: "MedSupply Co.",
          email: "contact@medsupply.com",
          phone: "+1-555-0101",
          address: "123 Medical District, City",
          rating: 4.5,
          productsSupplied: ["Antibiotics", "Vaccines", "Surgical Supplies"],
          leadTime: 3,
          paymentTerms: "Net 30",
          notes: "Reliable medical supplier",
          createdAt: new Date(),
        },
        {
          id: "sup-2",
          name: "Industrial Parts Ltd.",
          email: "sales@industrialparts.com",
          phone: "+1-555-0202",
          address: "456 Industry Blvd, City",
          rating: 4.2,
          productsSupplied: ["Lubricants", "Chemicals", "Safety Equipment"],
          leadTime: 5,
          paymentTerms: "Net 45",
          notes: "Good prices on bulk orders",
          createdAt: new Date(),
        },
        {
          id: "sup-3",
          name: "Fresh Foods Distributor",
          email: "orders@freshfoods.com",
          phone: "+1-555-0303",
          address: "789 Market Street, City",
          rating: 4.8,
          productsSupplied: ["Dairy", "Produce", "Packaged Foods"],
          leadTime: 1,
          paymentTerms: "Net 15",
          notes: "Daily deliveries available",
          createdAt: new Date(),
        },
      ]
      if (typeof window !== "undefined") {
        localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(defaultSuppliers))
      }
      return defaultSuppliers
    }
    return JSON.parse(data).map((s: any) => ({
      ...s,
      createdAt: new Date(s.createdAt),
    }))
  }

  async addSupplier(supplier: Omit<Supplier, "id" | "createdAt">): Promise<Supplier> {
    const suppliers = await this.getSuppliers()
    const newSupplier: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`,
      createdAt: new Date(),
    }
    suppliers.push(newSupplier)
    if (typeof window !== "undefined") {
      localStorage.setItem(this.SUPPLIERS_KEY, JSON.stringify(suppliers))
    }
    return newSupplier
  }

  // Locations Management
  async getLocations(): Promise<Location[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.LOCATIONS_KEY)
    if (!data) {
      // Initialize with sample locations
      const defaultLocations: Location[] = [
        {
          id: "loc-1",
          name: "Main Warehouse",
          type: "warehouse",
          capacity: 10000,
          currentStock: 0,
          address: "100 Storage Way, City",
          manager: "John Doe",
        },
        {
          id: "loc-2",
          name: "Cold Storage Room A",
          type: "fridge",
          capacity: 500,
          currentStock: 0,
          temperature: 4,
          humidity: 60,
        },
        {
          id: "loc-3",
          name: "Freezer Unit B",
          type: "freezer",
          capacity: 300,
          currentStock: 0,
          temperature: -18,
          humidity: 50,
        },
        {
          id: "loc-4",
          name: "Pharmacy Shelf 1",
          type: "shelf",
          capacity: 200,
          currentStock: 0,
          temperature: 22,
        },
        {
          id: "loc-5",
          name: "Retail Store Front",
          type: "store",
          capacity: 1000,
          currentStock: 0,
          address: "50 Main Street, City",
          manager: "Jane Smith",
        },
      ]
      if (typeof window !== "undefined") {
        localStorage.setItem(this.LOCATIONS_KEY, JSON.stringify(defaultLocations))
      }
      return defaultLocations
    }
    return JSON.parse(data)
  }

  // Usage Pattern Analysis & Predictions
  async analyzeUsagePatterns(): Promise<UsagePattern[]> {
    const items = await db.getItems()
    const transactions = await this.getTransactions()
    const patterns: UsagePattern[] = []

    for (const item of items) {
      const itemTransactions = transactions.filter(
        (t) => t.itemId === item.id && (t.type === "usage" || t.type === "sale"),
      )

      if (itemTransactions.length === 0) continue

      // Calculate usage rates
      const totalUsage = itemTransactions.reduce((sum, t) => sum + Math.abs(t.quantity), 0)
      const daysSinceFirstTransaction = Math.max(
        1,
        (new Date().getTime() - new Date(itemTransactions[0].timestamp).getTime()) / (1000 * 60 * 60 * 24),
      )

      const dailyUsage = totalUsage / daysSinceFirstTransaction
      const weeklyUsage = dailyUsage * 7
      const monthlyUsage = dailyUsage * 30

      // Predict expiry based on usage
      const daysUntilEmpty = item.quantity / Math.max(0.1, dailyUsage)
      const predictedExpiryDate = new Date(Date.now() + daysUntilEmpty * 24 * 60 * 60 * 1000)

      // Determine trend
      const recentTransactions = itemTransactions.slice(-5)
      const olderTransactions = itemTransactions.slice(-10, -5)
      const recentAvg =
        recentTransactions.reduce((sum, t) => sum + Math.abs(t.quantity), 0) / Math.max(1, recentTransactions.length)
      const olderAvg =
        olderTransactions.reduce((sum, t) => sum + Math.abs(t.quantity), 0) / Math.max(1, olderTransactions.length)

      let trend: "increasing" | "stable" | "decreasing" = "stable"
      if (recentAvg > olderAvg * 1.2) trend = "increasing"
      else if (recentAvg < olderAvg * 0.8) trend = "decreasing"

      patterns.push({
        itemId: item.id,
        itemName: item.name,
        averageDailyUsage: Math.round(dailyUsage * 100) / 100,
        averageWeeklyUsage: Math.round(weeklyUsage * 100) / 100,
        averageMonthlyUsage: Math.round(monthlyUsage * 100) / 100,
        predictedExpiryDate,
        confidenceScore: Math.min(95, 50 + itemTransactions.length * 5),
        trend,
      })
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.USAGE_PATTERNS_KEY, JSON.stringify(patterns))
    }

    return patterns
  }

  // Restock Recommendations
  async getRestockRecommendations(): Promise<RestockRecommendation[]> {
    const items = await db.getItems()
    const patterns = await this.analyzeUsagePatterns()
    const recommendations: RestockRecommendation[] = []

    for (const item of items) {
      const pattern = patterns.find((p) => p.itemId === item.id)
      if (!pattern) continue

      const daysUntilStockout = item.quantity / Math.max(0.1, pattern.averageDailyUsage)
      const estimatedStockoutDate = new Date(Date.now() + daysUntilStockout * 24 * 60 * 60 * 1000)

      let urgency: "low" | "medium" | "high" | "critical" = "low"
      if (daysUntilStockout <= 3) urgency = "critical"
      else if (daysUntilStockout <= 7) urgency = "high"
      else if (daysUntilStockout <= 14) urgency = "medium"

      if (urgency !== "low" || item.quantity < 10) {
        const recommendedQuantity = Math.ceil(pattern.averageMonthlyUsage * 1.2) // 20% buffer

        recommendations.push({
          itemId: item.id,
          itemName: item.name,
          currentQuantity: item.quantity,
          recommendedQuantity,
          urgency,
          estimatedStockoutDate,
          reason:
            urgency === "critical"
              ? "Critical: Stock will run out within 3 days"
              : urgency === "high"
                ? "High: Stock will run out within a week"
                : "Medium: Stock is below optimal levels",
          estimatedCost: recommendedQuantity * 10, // Placeholder cost
        })
      }
    }

    return recommendations.sort((a, b) => {
      const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 }
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    })
  }

  // FIFO Stock Handling
  async getItemsForFIFO(): Promise<Item[]> {
    const items = await db.getItems()
    // Sort by expiry date (earliest first) for FIFO handling
    return items.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
  }


  async transferStock(
    itemId: string,
    fromLocation: string,
    toLocation: string,
    quantity: number,
    performedBy: string,
  ): Promise<{ success: boolean; message: string }> {
    const items = await db.getItems()
    const item = items.find((i) => i.id === itemId && i.location === fromLocation)

    if (!item) {
      return { success: false, message: "Item not found at source location" }
    }

    if (item.quantity < quantity) {
      return { success: false, message: `Insufficient quantity at ${fromLocation}` }
    }

    // Record outbound transaction
    await this.recordTransaction({
      itemId,
      type: "transfer",
      quantity: -quantity,
      beforeQuantity: item.quantity,
      afterQuantity: item.quantity - quantity,
      location: fromLocation,
      reason: `Transfer to ${toLocation}`,
      performedBy,
      metadata: { transferTo: toLocation },
    })

    return { success: true, message: `Successfully transferred ${quantity} units to ${toLocation}` }
  }
}

export const inventoryService = new InventoryService()

export async function getItemsFromBackend(): Promise<Item[]> {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    const response = await fetch(`${API_URL}/items`)

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Backend API error:', error)
    return []
  }
}
