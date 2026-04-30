import type { Item, UsagePattern } from "@/types"
import { inventoryService } from "./inventory-service"

export interface ExpiryRiskAnalysis {
  itemId: string
  itemName: string
  riskLevel: "critical" | "high" | "medium" | "low"
  riskScore: number // 0-100
  daysUntilExpiry: number
  factors: {
    expiryProximity: number
    quantityRisk: number
    usageRate: number
    historicalWaste: number
  }
  recommendations: string[]
}

export interface DemandForecast {
  itemId: string
  itemName: string
  predictedDemand: {
    next7Days: number
    next14Days: number
    next30Days: number
  }
  confidence: number
  trend: "increasing" | "stable" | "decreasing"
  seasonalFactors: boolean
}

export interface WasteReduction {
  totalPotentialWaste: number
  estimatedCost: number
  recommendations: {
    id: string
    priority: "critical" | "high" | "medium" | "low"
    action: string
    impact: string
    estimatedSavings: number
  }[]
}

export interface ProductSubstitute {
  originalItemId: string
  originalItemName: string
  substitutes: {
    itemId: string
    itemName: string
    similarity: number
    availability: boolean
    priceComparison: "cheaper" | "similar" | "expensive"
  }[]
}

export interface SmartRestockPrediction {
  itemId: string
  itemName: string
  currentStock: number
  optimalStock: number
  reorderPoint: number
  reorderQuantity: number
  estimatedLeadTime: number
  urgency: "immediate" | "soon" | "plan-ahead" | "adequate"
  reasoning: string
}

class AIIntelligenceService {
  // Expiry Risk Scoring
  async analyzeExpiryRisk(items: Item[]): Promise<ExpiryRiskAnalysis[]> {
    const today = new Date()
    const analyses: ExpiryRiskAnalysis[] = []

    for (const item of items) {
      const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      // Calculate risk factors (0-100 scale)
      const expiryProximity = Math.max(0, 100 - daysUntilExpiry * 5) // Closer = higher risk
      const quantityRisk = Math.min(100, (item.quantity / 10) * 20) // More quantity at risk
      const usageRate = await this.calculateUsageRisk(item.id)
      const historicalWaste = await this.calculateHistoricalWaste(item.id)

      // Weighted average
      const riskScore = Math.round(
        expiryProximity * 0.4 + quantityRisk * 0.2 + usageRate * 0.25 + historicalWaste * 0.15,
      )

      let riskLevel: "critical" | "high" | "medium" | "low"
      if (riskScore >= 80) riskLevel = "critical"
      else if (riskScore >= 60) riskLevel = "high"
      else if (riskScore >= 40) riskLevel = "medium"
      else riskLevel = "low"

      const recommendations = this.generateRiskRecommendations(item, riskLevel, daysUntilExpiry)

      analyses.push({
        itemId: item.id,
        itemName: item.name,
        riskLevel,
        riskScore,
        daysUntilExpiry,
        factors: {
          expiryProximity,
          quantityRisk,
          usageRate,
          historicalWaste,
        },
        recommendations,
      })
    }

    return analyses.sort((a, b) => b.riskScore - a.riskScore)
  }

  private async calculateUsageRisk(itemId: string): Promise<number> {
    const patterns = await inventoryService.analyzeUsagePatterns()
    const pattern = patterns.find((p) => p.itemId === itemId)
    if (!pattern) return 50 // Default medium risk

    // Lower usage = higher risk
    if (pattern.averageDailyUsage < 0.5) return 80
    if (pattern.averageDailyUsage < 2) return 60
    if (pattern.averageDailyUsage < 5) return 40
    return 20
  }

  private async calculateHistoricalWaste(itemId: string): Promise<number> {
    // Simulate historical waste analysis
    // In production, this would query actual waste records
    return Math.floor(Math.random() * 30) + 10 // 10-40
  }

  private generateRiskRecommendations(item: Item, riskLevel: string, daysUntilExpiry: number): string[] {
    const recommendations: string[] = []

    if (riskLevel === "critical") {
      if (daysUntilExpiry <= 0) {
        recommendations.push("URGENT: Item has expired - dispose immediately")
        recommendations.push("Document disposal for compliance records")
      } else {
        recommendations.push(`Use within ${daysUntilExpiry} days to avoid waste`)
        recommendations.push("Consider 50% discount for quick sale")
        recommendations.push("Alert staff to prioritize this item")
      }
    } else if (riskLevel === "high") {
      recommendations.push("Move to front of shelf (FIFO)")
      recommendations.push("Apply 20-30% promotional discount")
      recommendations.push("Include in daily specials or bundles")
    } else if (riskLevel === "medium") {
      recommendations.push("Monitor closely for the next week")
      recommendations.push("Plan promotional activities")
    }

    return recommendations
  }

  // Usage-Based Expiry Prediction
  async predictExpiry(items: Item[]): Promise<UsagePattern[]> {
    return await inventoryService.analyzeUsagePatterns()
  }

  // Demand Forecasting
  async forecastDemand(items: Item[]): Promise<DemandForecast[]> {
    const patterns = await this.predictExpiry(items)
    const forecasts: DemandForecast[] = []

    for (const pattern of patterns) {
      const baselineDemand = pattern.averageDailyUsage

      // Apply trend multiplier
      let trendMultiplier = 1
      if (pattern.trend === "increasing") trendMultiplier = 1.15
      else if (pattern.trend === "decreasing") trendMultiplier = 0.85

      // Simulate seasonal factors (in production, use historical data)
      const seasonalMultiplier = 1 + (Math.random() * 0.2 - 0.1) // ±10%

      const predictedDailyDemand = baselineDemand * trendMultiplier * seasonalMultiplier

      forecasts.push({
        itemId: pattern.itemId,
        itemName: pattern.itemName,
        predictedDemand: {
          next7Days: Math.round(predictedDailyDemand * 7),
          next14Days: Math.round(predictedDailyDemand * 14),
          next30Days: Math.round(predictedDailyDemand * 30),
        },
        confidence: pattern.confidenceScore,
        trend: pattern.trend,
        seasonalFactors: Math.abs(seasonalMultiplier - 1) > 0.05,
      })
    }

    return forecasts
  }

  // Waste Reduction Recommendations
  async generateWasteReduction(items: Item[]): Promise<WasteReduction> {
    const riskAnalyses = await this.analyzeExpiryRisk(items)
    const highRiskItems = riskAnalyses.filter((a) => a.riskScore >= 60)

    const totalPotentialWaste = highRiskItems.reduce((sum, item) => {
      const itemData = items.find((i) => i.id === item.itemId)
      return sum + (itemData?.quantity || 0)
    }, 0)

    const estimatedCost = totalPotentialWaste * 15 // Average $15 per unit

    const recommendations = [
      {
        id: "rec-1",
        priority: "critical" as const,
        action: "Implement FIFO stock rotation immediately",
        impact: "Reduce waste by 40-50%",
        estimatedSavings: estimatedCost * 0.45,
      },
      {
        id: "rec-2",
        priority: "high" as const,
        action: "Create dynamic pricing for items expiring within 7 days",
        impact: "Increase turnover rate by 60%",
        estimatedSavings: estimatedCost * 0.35,
      },
      {
        id: "rec-3",
        priority: "high" as const,
        action: "Set up automated alerts 3 days before expiry",
        impact: "Enable proactive management",
        estimatedSavings: estimatedCost * 0.25,
      },
      {
        id: "rec-4",
        priority: "medium" as const,
        action: "Partner with food banks or donation centers",
        impact: "Tax benefits + social responsibility",
        estimatedSavings: estimatedCost * 0.15,
      },
      {
        id: "rec-5",
        priority: "medium" as const,
        action: "Optimize order quantities based on demand patterns",
        impact: "Reduce overstock by 30%",
        estimatedSavings: estimatedCost * 0.2,
      },
    ]

    return {
      totalPotentialWaste,
      estimatedCost,
      recommendations,
    }
  }

  // Product Substitute Recommendations
  async suggestSubstitutes(items: Item[]): Promise<ProductSubstitute[]> {
    const substitutes: ProductSubstitute[] = []

    for (const item of items) {
      // Find items in same category
      const similarItems = items.filter(
        (i) => i.id !== item.id && i.category === item.category && i.sector === item.sector,
      )

      if (similarItems.length === 0) continue

      substitutes.push({
        originalItemId: item.id,
        originalItemName: item.name,
        substitutes: similarItems.slice(0, 3).map((sub) => {
          const daysOriginal = Math.ceil((item.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          const daysSub = Math.ceil((sub.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

          // Calculate similarity based on multiple factors
          const categoryMatch = 40
          const sectorMatch = 30
          const freshness = daysSub > daysOriginal ? 15 : 0
          const availability = sub.quantity > 5 ? 15 : 5

          const similarity = categoryMatch + sectorMatch + freshness + availability

          return {
            itemId: sub.id,
            itemName: sub.name,
            similarity,
            availability: sub.quantity > 0,
            priceComparison: Math.random() > 0.5 ? "similar" : Math.random() > 0.5 ? "cheaper" : "expensive",
          }
        }),
      })
    }

    return substitutes
  }

  // Smart Restock Quantity Prediction
  async predictRestockQuantity(items: Item[]): Promise<SmartRestockPrediction[]> {
    const patterns = await this.predictExpiry(items)
    const forecasts = await this.forecastDemand(items)
    const predictions: SmartRestockPrediction[] = []

    for (const item of items) {
      const pattern = patterns.find((p) => p.itemId === item.id)
      const forecast = forecasts.find((f) => f.itemId === item.id)

      if (!pattern || !forecast) continue

      // Calculate optimal stock level (30 days of demand + safety stock)
      const optimalStock = Math.ceil(forecast.predictedDemand.next30Days * 1.2)

      // Reorder point (when to order - 7 days of demand)
      const reorderPoint = Math.ceil(forecast.predictedDemand.next7Days)

      // Reorder quantity (bring back to optimal level)
      const reorderQuantity = Math.max(0, optimalStock - item.quantity)

      // Determine urgency
      let urgency: "immediate" | "soon" | "plan-ahead" | "adequate"
      if (item.quantity <= reorderPoint * 0.5) urgency = "immediate"
      else if (item.quantity <= reorderPoint) urgency = "soon"
      else if (item.quantity <= optimalStock * 0.7) urgency = "plan-ahead"
      else urgency = "adequate"

      let reasoning = ""
      if (urgency === "immediate") {
        reasoning = `Stock critically low. Will run out in ${Math.ceil(item.quantity / pattern.averageDailyUsage)} days`
      } else if (urgency === "soon") {
        reasoning = `Stock below reorder point. Order now to maintain buffer`
      } else if (urgency === "plan-ahead") {
        reasoning = `Stock adequate but trending low. Plan reorder for next week`
      } else {
        reasoning = `Stock levels healthy. No immediate action needed`
      }

      predictions.push({
        itemId: item.id,
        itemName: item.name,
        currentStock: item.quantity,
        optimalStock,
        reorderPoint,
        reorderQuantity,
        estimatedLeadTime: 5, // Default 5 days, would come from supplier data
        urgency,
        reasoning,
      })
    }

    return predictions.sort((a, b) => {
      const urgencyOrder = { immediate: 0, soon: 1, "plan-ahead": 2, adequate: 3 }
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    })
  }
}

export const aiIntelligence = new AIIntelligenceService()
