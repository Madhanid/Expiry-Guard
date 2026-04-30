"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Brain,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  Target,
  DollarSign,
  RefreshCw,
  BarChart3,
  Sparkles,
} from "lucide-react"
import type { Item } from "@/types"
import {
  aiIntelligence,
  type ExpiryRiskAnalysis,
  type DemandForecast,
  type WasteReduction,
  type ProductSubstitute,
  type SmartRestockPrediction,
} from "@/lib/ai-intelligence-service"

interface AIInsightsViewProps {
  items: Item[]
}

export function AIInsightsView({ items }: AIInsightsViewProps) {
  const [riskAnalyses, setRiskAnalyses] = useState<ExpiryRiskAnalysis[]>([])
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([])
  const [wasteReduction, setWasteReduction] = useState<WasteReduction | null>(null)
  const [substitutes, setSubstitutes] = useState<ProductSubstitute[]>([])
  const [restockPredictions, setRestockPredictions] = useState<SmartRestockPrediction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAIInsights()
  }, [items])

  const loadAIInsights = async () => {
    setLoading(true)
    const [risks, forecasts, waste, subs, restock] = await Promise.all([
      aiIntelligence.analyzeExpiryRisk(items),
      aiIntelligence.forecastDemand(items),
      aiIntelligence.generateWasteReduction(items),
      aiIntelligence.suggestSubstitutes(items),
      aiIntelligence.predictRestockQuantity(items),
    ])

    setRiskAnalyses(risks)
    setDemandForecasts(forecasts)
    setWasteReduction(waste)
    setSubstitutes(subs)
    setRestockPredictions(restock)
    setLoading(false)
  }

  const overallRiskScore = Math.round(
    riskAnalyses.reduce((sum, r) => sum + r.riskScore, 0) / Math.max(1, riskAnalyses.length),
  )

  const criticalItems = riskAnalyses.filter((r) => r.riskLevel === "critical").length
  const highRiskItems = riskAnalyses.filter((r) => r.riskLevel === "high").length

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Predictive Intelligence</h1>
          <p className="text-gray-600">Advanced analytics powered by machine learning</p>
        </div>
        <Button
          onClick={loadAIInsights}
          disabled={loading}
          className="bg-gradient-to-r from-rose-400 to-pink-500 text-white gap-2"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          Refresh Analysis
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Risk Score</p>
              <p className="text-2xl font-bold text-purple-600">{overallRiskScore}%</p>
            </div>
          </div>
          <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-400 to-purple-600"
              style={{ width: `${overallRiskScore}%` }}
            />
          </div>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Critical Items</p>
              <p className="text-2xl font-bold text-red-600">{criticalItems}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Requires immediate action</p>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-orange-600">{highRiskItems}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Monitor closely</p>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Potential Savings</p>
              <p className="text-2xl font-bold text-green-600">
                ${wasteReduction?.estimatedCost.toLocaleString() || 0}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">From waste reduction</p>
        </Card>
      </div>

      {/* Expiry Risk Analysis */}
      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-500" />
          Expiry Risk Scoring (Top 10)
        </h3>
        <div className="space-y-3">
          {riskAnalyses.slice(0, 10).map((analysis) => (
            <div key={analysis.itemId} className="p-4 bg-rose-50 rounded-lg border border-rose-200">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{analysis.itemName}</p>
                  <p className="text-sm text-gray-600">Expires in {analysis.daysUntilExpiry} days</p>
                </div>
                <div className="text-right">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      analysis.riskLevel === "critical"
                        ? "bg-red-100 text-red-700"
                        : analysis.riskLevel === "high"
                          ? "bg-orange-100 text-orange-700"
                          : analysis.riskLevel === "medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                    }`}
                  >
                    {analysis.riskLevel.toUpperCase()}
                  </span>
                  <p className="text-2xl font-bold text-rose-600 mt-1">{analysis.riskScore}%</p>
                </div>
              </div>
              <div className="mt-3 space-y-1">
                {analysis.recommendations.map((rec, idx) => (
                  <p key={idx} className="text-sm text-gray-700">
                    • {rec}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Demand Forecasting */}
      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-rose-500" />
          Demand Forecasting
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-rose-200">
                <th className="text-left p-3 text-gray-700 font-semibold">Item</th>
                <th className="text-right p-3 text-gray-700 font-semibold">7 Days</th>
                <th className="text-right p-3 text-gray-700 font-semibold">14 Days</th>
                <th className="text-right p-3 text-gray-700 font-semibold">30 Days</th>
                <th className="text-center p-3 text-gray-700 font-semibold">Trend</th>
                <th className="text-center p-3 text-gray-700 font-semibold">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {demandForecasts.slice(0, 8).map((forecast) => (
                <tr key={forecast.itemId} className="border-b border-rose-100">
                  <td className="p-3 text-gray-900">{forecast.itemName}</td>
                  <td className="p-3 text-right text-gray-900">{forecast.predictedDemand.next7Days}</td>
                  <td className="p-3 text-right text-gray-900">{forecast.predictedDemand.next14Days}</td>
                  <td className="p-3 text-right text-gray-900">{forecast.predictedDemand.next30Days}</td>
                  <td className="p-3 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        forecast.trend === "increasing"
                          ? "bg-green-100 text-green-700"
                          : forecast.trend === "decreasing"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {forecast.trend}
                    </span>
                  </td>
                  <td className="p-3 text-center text-gray-900">{forecast.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Waste Reduction Recommendations */}
      {wasteReduction && (
        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-500" />
            Waste Reduction Strategy
          </h3>
          <div className="mb-4 p-4 bg-rose-50 rounded-lg border border-rose-200">
            <p className="text-gray-900">
              <span className="font-semibold">Potential Waste:</span> {wasteReduction.totalPotentialWaste} units
            </p>
            <p className="text-gray-900">
              <span className="font-semibold">Estimated Cost:</span> ${wasteReduction.estimatedCost.toLocaleString()}
            </p>
          </div>
          <div className="space-y-3">
            {wasteReduction.recommendations.map((rec) => (
              <div
                key={rec.id}
                className={`p-4 rounded-lg border ${
                  rec.priority === "critical"
                    ? "bg-red-50 border-red-300"
                    : rec.priority === "high"
                      ? "bg-orange-50 border-orange-300"
                      : "bg-yellow-50 border-yellow-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          rec.priority === "critical"
                            ? "bg-red-200 text-red-800"
                            : rec.priority === "high"
                              ? "bg-orange-200 text-orange-800"
                              : "bg-yellow-200 text-yellow-800"
                        }`}
                      >
                        {rec.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900 mb-1">{rec.action}</p>
                    <p className="text-sm text-gray-600 mb-2">{rec.impact}</p>
                    <p className="text-sm text-green-700 font-semibold">
                      Estimated Savings: ${rec.estimatedSavings.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Smart Restock Predictions */}
      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-rose-500" />
          Smart Restock Quantity Predictions
        </h3>
        <div className="space-y-3">
          {restockPredictions.slice(0, 8).map((prediction) => (
            <div key={prediction.itemId} className="p-4 bg-rose-50 rounded-lg border border-rose-200">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{prediction.itemName}</p>
                  <p className="text-sm text-gray-600">{prediction.reasoning}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    prediction.urgency === "immediate"
                      ? "bg-red-100 text-red-700"
                      : prediction.urgency === "soon"
                        ? "bg-orange-100 text-orange-700"
                        : prediction.urgency === "plan-ahead"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                  }`}
                >
                  {prediction.urgency.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                <div>
                  <p className="text-gray-600">Current</p>
                  <p className="text-gray-900 font-semibold">{prediction.currentStock}</p>
                </div>
                <div>
                  <p className="text-gray-600">Optimal</p>
                  <p className="text-gray-900 font-semibold">{prediction.optimalStock}</p>
                </div>
                <div>
                  <p className="text-gray-600">Reorder Qty</p>
                  <p className="text-gray-900 font-semibold">{prediction.reorderQuantity}</p>
                </div>
                <div>
                  <p className="text-gray-600">Lead Time</p>
                  <p className="text-gray-900 font-semibold">{prediction.estimatedLeadTime} days</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Product Substitutes */}
      {substitutes.length > 0 && (
        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-rose-500" />
            Product Substitute Recommendations
          </h3>
          <div className="space-y-4">
            {substitutes.slice(0, 5).map((sub) => (
              <div key={sub.originalItemId} className="p-4 bg-rose-50 rounded-lg border border-rose-200">
                <p className="font-semibold text-gray-900 mb-3">If {sub.originalItemName} is unavailable:</p>
                <div className="space-y-2">
                  {sub.substitutes.map((substitute) => (
                    <div
                      key={substitute.itemId}
                      className="flex items-center justify-between p-2 bg-white rounded border border-rose-100"
                    >
                      <div>
                        <p className="text-gray-900">{substitute.itemName}</p>
                        <p className="text-xs text-gray-600">
                          {substitute.similarity}% match • {substitute.availability ? "In Stock" : "Out of Stock"}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          substitute.priceComparison === "cheaper"
                            ? "bg-green-100 text-green-700"
                            : substitute.priceComparison === "similar"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {substitute.priceComparison}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
