"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TrendingDown, TrendingUp, AlertCircle, MapPin, Users, ArrowRight, ShoppingCart, Minus } from "lucide-react"
import type { Item, StockAlert, Supplier, Location, UsagePattern, RestockRecommendation } from "@/types"
import { inventoryService } from "@/lib/inventory-service"

interface InventoryManagementViewProps {
  items: Item[]
  onRefresh: () => void
}

export function InventoryManagementView({ items, onRefresh }: InventoryManagementViewProps) {
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [usagePatterns, setUsagePatterns] = useState<UsagePattern[]>([])
  const [restockRecommendations, setRestockRecommendations] = useState<RestockRecommendation[]>([])
  const [selectedItem, setSelectedItem] = useState<string>("")
  const [deductQuantity, setDeductQuantity] = useState(1)

  useEffect(() => {
    loadData()
  }, [items])

  const loadData = async () => {
    const alerts = await inventoryService.getStockAlerts()
    const sups = await inventoryService.getSuppliers()
    const locs = await inventoryService.getLocations()
    const patterns = await inventoryService.analyzeUsagePatterns()
    const restock = await inventoryService.getRestockRecommendations()

    setStockAlerts(alerts)
    setSuppliers(sups)
    setLocations(locs)
    setUsagePatterns(patterns)
    setRestockRecommendations(restock)
  }

  const handleDeductStock = async () => {
    if (!selectedItem) return
    const result = await inventoryService.deductStock(selectedItem, deductQuantity, "usage", "Manual usage entry")
    if (result.success) {
      alert(result.message)
      onRefresh()
      loadData()
    } else {
      alert(result.message)
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Smart Inventory Management</h1>
        <p className="text-gray-600">Auto stock deduction, alerts, batch tracking & supplier management</p>
      </div>

      {/* Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-rose-500" />
            <h2 className="text-xl font-bold text-gray-900">Stock Alerts</h2>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {stockAlerts.length === 0 ? (
              <p className="text-gray-600">No active stock alerts</p>
            ) : (
              stockAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border ${
                    alert.severity === "critical"
                      ? "bg-red-50 border-red-300"
                      : alert.severity === "high"
                        ? "bg-orange-50 border-orange-300"
                        : "bg-yellow-50 border-yellow-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{alert.message}</p>
                      <p className="text-sm text-gray-600">
                        {alert.type === "out-of-stock" ? "Out of Stock" : `${alert.currentValue} units remaining`}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => inventoryService.resolveAlert(alert.id).then(loadData)}
                      className="bg-white text-gray-700 hover:bg-gray-50"
                    >
                      Resolve
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Quick Stock Deduction */}
        <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <Minus className="w-6 h-6 text-rose-500" />
            <h2 className="text-xl font-bold text-gray-900">Quick Stock Deduction</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Item</label>
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="w-full p-2 border border-rose-200 rounded-lg bg-white text-gray-900"
              >
                <option value="">Choose an item...</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Qty: {item.quantity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity to Deduct</label>
              <Input
                type="number"
                min="1"
                value={deductQuantity}
                onChange={(e) => setDeductQuantity(Number.parseInt(e.target.value) || 1)}
                className="bg-white border-rose-200 text-gray-900"
              />
            </div>
            <Button
              onClick={handleDeductStock}
              className="w-full bg-gradient-to-r from-rose-400 to-pink-500 text-white"
            >
              Deduct Stock
            </Button>
          </div>
        </Card>
      </div>

      {/* Restock Recommendations */}
      <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <ShoppingCart className="w-6 h-6 text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900">Restock Recommendations</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-rose-200">
                <th className="text-left p-3 text-gray-700 font-semibold">Item</th>
                <th className="text-left p-3 text-gray-700 font-semibold">Current</th>
                <th className="text-left p-3 text-gray-700 font-semibold">Recommended</th>
                <th className="text-left p-3 text-gray-700 font-semibold">Urgency</th>
                <th className="text-left p-3 text-gray-700 font-semibold">Stockout Date</th>
                <th className="text-left p-3 text-gray-700 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {restockRecommendations.map((rec) => (
                <tr key={rec.itemId} className="border-b border-rose-100">
                  <td className="p-3 text-gray-900">{rec.itemName}</td>
                  <td className="p-3 text-gray-900">{rec.currentQuantity}</td>
                  <td className="p-3 text-gray-900">{rec.recommendedQuantity}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        rec.urgency === "critical"
                          ? "bg-red-100 text-red-700"
                          : rec.urgency === "high"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {rec.urgency.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3 text-gray-600">{rec.estimatedStockoutDate.toLocaleDateString()}</td>
                  <td className="p-3">
                    <Button size="sm" variant="outline" className="bg-white text-gray-700 hover:bg-rose-50">
                      Order Now
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Usage Patterns */}
      <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-6 h-6 text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900">Usage Pattern Analysis</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {usagePatterns.slice(0, 6).map((pattern) => (
            <div key={pattern.itemId} className="p-4 bg-rose-50 rounded-lg border border-rose-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{pattern.itemName}</h3>
                {pattern.trend === "increasing" ? (
                  <TrendingUp className="w-5 h-5 text-green-600" />
                ) : pattern.trend === "decreasing" ? (
                  <TrendingDown className="w-5 h-5 text-red-600" />
                ) : (
                  <ArrowRight className="w-5 h-5 text-gray-600" />
                )}
              </div>
              <div className="space-y-1 text-sm text-gray-700">
                <p>Daily: {pattern.averageDailyUsage} units</p>
                <p>Weekly: {pattern.averageWeeklyUsage} units</p>
                <p>Monthly: {pattern.averageMonthlyUsage} units</p>
                <p className="text-xs text-gray-600">Confidence: {pattern.confidenceScore}%</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Suppliers & Locations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-rose-500" />
            <h2 className="text-xl font-bold text-gray-900">Suppliers ({suppliers.length})</h2>
          </div>
          <div className="space-y-3">
            {suppliers.map((supplier) => (
              <div key={supplier.id} className="p-3 bg-rose-50 rounded-lg border border-rose-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{supplier.name}</h3>
                    <p className="text-sm text-gray-600">{supplier.email}</p>
                    <p className="text-xs text-gray-500 mt-1">Lead time: {supplier.leadTime} days</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">Rating: {supplier.rating}/5</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <MapPin className="w-6 h-6 text-rose-500" />
            <h2 className="text-xl font-bold text-gray-900">Storage Locations ({locations.length})</h2>
          </div>
          <div className="space-y-3">
            {locations.map((location) => (
              <div key={location.id} className="p-3 bg-rose-50 rounded-lg border border-rose-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{location.name}</h3>
                    <p className="text-sm text-gray-600 capitalize">{location.type}</p>
                    {location.temperature && (
                      <p className="text-xs text-gray-500 mt-1">Temp: {location.temperature}°C</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-900">
                      {location.currentStock} / {location.capacity}
                    </div>
                    <div className="text-xs text-gray-600">units</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
