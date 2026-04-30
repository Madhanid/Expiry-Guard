export type Sector = "medical" | "industry" | "supermarket"

export type AlertLevel = "critical" | "warning" | "info"

export type ViewType =
  | "dashboard"
  | "products"
  | "alerts"
  | "calendar"
  | "scanner"
  | "insights"
  | "reports"
  | "settings"
  | "inventory" // Added inventory management view
  | "notifications" // Added notifications view

export type StorageType = "fridge" | "shelf" | "freezer"

export interface Item {
  id: string
  name: string
  sector: Sector
  category: string
  expiryDate: Date
  quantity: number
  batchNumber: string
  location: string
  storageType: StorageType
  supplier: string
  addedDate: Date
  image?: string
  temperature?: number
}

export interface Alert {
  id: string
  itemId: string
  itemName: string
  sector: Sector
  level: AlertLevel
  message: string
  daysUntilExpiry: number
  aiPrediction?: string
}

export interface AIInsight {
  type: "risk" | "recommendation" | "prediction"
  title: string
  description: string
  score?: number
  items?: string[]
}

export interface EmailConfig {
  smtpServer: string
  smtpPort: number
  email: string
  password: string
  enabled: boolean
}

export interface AuditLog {
  id: string
  userId: string
  userName: string
  action: string
  entityType: string
  entityId: string
  details: string
  timestamp: Date
}

export interface User {
  id: string
  name: string
  email: string
  role: "admin" | "manager" | "staff"
  createdAt: Date
}

export interface EmailAlert {
  id: string
  itemId: string
  recipient: string
  subject: string
  body: string
  sentAt: Date
  status: "pending" | "sent" | "failed"
}

export interface BackendResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface NotificationSettings {
  emailEnabled: boolean
  emailRecipients: string[]
  alertThresholds: {
    critical: number // days
    warning: number // days
    info: number // days
  }
  dailyReportEnabled: boolean
  weeklyReportEnabled: boolean
}

export interface StockTransaction {
  id: string
  itemId: string
  type: "usage" | "sale" | "purchase" | "return" | "adjustment" | "transfer"
  quantity: number
  beforeQuantity: number
  afterQuantity: number
  location: string
  reason: string
  performedBy: string
  timestamp: Date
  metadata?: {
    transferTo?: string
    invoiceNumber?: string
    customerId?: string
  }
}

export interface Supplier {
  id: string
  name: string
  email: string
  phone: string
  address: string
  rating: number
  productsSupplied: string[]
  leadTime: number // days
  paymentTerms: string
  notes: string
  createdAt: Date
}

export interface Location {
  id: string
  name: string
  type: "warehouse" | "store" | "room" | "fridge" | "freezer" | "shelf"
  capacity: number
  currentStock: number
  temperature?: number
  humidity?: number
  address?: string
  manager?: string
}

export interface StockAlert {
  id: string
  itemId: string
  type: "low-stock" | "out-of-stock" | "overstocked" | "expiring-soon"
  threshold: number
  currentValue: number
  severity: "low" | "medium" | "high" | "critical"
  message: string
  createdAt: Date
  resolved: boolean
}

export interface UsagePattern {
  itemId: string
  itemName: string
  averageDailyUsage: number
  averageWeeklyUsage: number
  averageMonthlyUsage: number
  predictedExpiryDate: Date
  confidenceScore: number
  trend: "increasing" | "stable" | "decreasing"
}

export interface RestockRecommendation {
  itemId: string
  itemName: string
  currentQuantity: number
  recommendedQuantity: number
  urgency: "low" | "medium" | "high" | "critical"
  estimatedStockoutDate: Date
  reason: string
  estimatedCost: number
  supplierId?: string
}
