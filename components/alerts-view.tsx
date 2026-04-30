"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertTriangle, Mail, Bell, MessageSquare, Phone, Loader2 } from "lucide-react"
import type { Item } from "@/types"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

// Use Next.js API route instead of Flask directly
const API_BASE_URL = '' // Empty string means same origin (Next.js API)

interface AlertsViewProps {
  items: Item[]
}

export function AlertsView({ items }: AlertsViewProps) {
  const { toast } = useToast()
  const [isEmailSending, setIsEmailSending] = useState(false)
  const [isSmsSending, setIsSmsSending] = useState(false)
  const today = new Date()

  const expiringSoon = items
    .map((item) => {
      const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return { ...item, daysUntilExpiry: days }
    })
    .filter((item) => item.daysUntilExpiry > 0 && item.daysUntilExpiry <= 7)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)

  const expired = items
    .map((item) => {
      const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return { ...item, daysOverdue: Math.abs(days) }
    })
    .filter((item) => item.expiryDate < today)
    .sort((a, b) => b.daysOverdue - a.daysOverdue)

  // Get all items expiring within 14 days (for email)
  const allExpiringItems = items
    .map((item) => {
      const days = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return { ...item, daysUntilExpiry: days }
    })
    .filter((item) => item.daysUntilExpiry > 0 && item.daysUntilExpiry <= 14)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)

  const handleSendEmailAlert = async () => {
    if (isEmailSending) return
    
    setIsEmailSending(true)
    try {
      toast({
        title: "Sending Email Alert",
        description: "Please wait while we send the email alert with all expiring items...",
      })

      // First, save/update notification settings to ensure email is enabled and recipient is set
      try {
        await fetch(`/api/notification-settings`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emailEnabled: true,
            emailRecipients: ['madjes2519@gmail.com'],
            alertThresholds: { critical: 3, warning: 7, info: 14 },
            dailyReportEnabled: true,
            weeklyReportEnabled: true,
          }),
        })
      } catch (e) {
        console.warn("Could not save notification settings:", e)
      }

      // Also save email config to ensure it's set correctly
      try {
        await fetch(`/api/email-config`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            smtpServer: "smtp.gmail.com",
            smtpPort: 587,
            email: "madjes2519@gmail.com",
            password: "ahon yrkv ujob udtz",
            enabled: true,
          }),
        })
      } catch (e) {
        console.warn("Could not save email config:", e)
      }

      // Check if there are items expiring soon
      if (allExpiringItems.length === 0 && expired.length === 0) {
        toast({
          title: "No Items Expiring Soon",
          description: "There are no items expiring within 14 days to send alerts for.",
        })
        setIsEmailSending(false)
        return
      }

      // Send email alert using the new endpoint
      const response = await fetch(`/api/send-email-alert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()
      
      if (result.success) {
        const expiredCount = result.expired_count || 0
        const expiringCount = result.expiring_count || 0
        toast({
          title: "Email Alert Sent",
          description: `Email alert sent successfully to madjes2519@gmail.com${expiredCount > 0 || expiringCount > 0 ? ` with ${expiredCount} expired and ${expiringCount} expiring items` : ''}`,
        })
      } else {
        toast({
          title: "Email Alert Failed",
          description: result.error || "Failed to send email alert. Please check your email configuration.",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Error sending email alert:", error)
      
      // Check if it's a network error (backend not running)
      if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        toast({
          title: "Cannot Connect to Backend",
          description: "Please ensure the Flask backend is running on port 5000. Start it with: python backend/app.py",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: error.message || "An unexpected error occurred. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setIsEmailSending(false)
    }
  }

  const handleSendSMSAlert = async () => {
    if (isSmsSending) return
    
    setIsSmsSending(true)
    try {
      toast({
        title: "Sending SMS Alert",
        description: "Please wait while we send the SMS alert...",
      })

      // Get SMS config from localStorage or use default
      let phoneNumber = '+916369031213' // Default from config
      const savedConfig = localStorage.getItem('sms_config')
      if (savedConfig) {
        try {
          const config = JSON.parse(savedConfig)
          phoneNumber = config.toNumber || phoneNumber
        } catch (e) {
          console.warn("Could not parse SMS config:", e)
        }
      }

      const response = await fetch(`/api/sms/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items,
          toNumber: phoneNumber
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "SMS Alert Sent",
          description: `SMS alert has been sent to ${phoneNumber}`,
        })
      } else {
        toast({
          title: "SMS Alert Failed",
          description: result.error || "Failed to send SMS alert. Please check your SMS configuration or ensure you have an SMS API key configured.",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Error sending SMS alert:", error)
      
      // Check if it's a network error (backend not running)
      if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        toast({
          title: "Cannot Connect to Backend",
          description: "Please ensure the Flask backend is running on port 5000. Start it with: python backend/app.py",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: error.message || "An unexpected error occurred. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setIsSmsSending(false)
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Expiry Alerts</h1>
          <p className="text-gray-600">Monitor and manage expiring items</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleSendEmailAlert}
            disabled={isEmailSending}
            className="bg-white border-rose-200 text-gray-700 hover:bg-rose-50 gap-2"
          >
            {isEmailSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
            Send Email Alert
          </Button>
          <Button
            variant="outline"
            onClick={handleSendSMSAlert}
            disabled={isSmsSending}
            className="bg-white border-rose-200 text-gray-700 hover:bg-rose-50 gap-2"
          >
            {isSmsSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MessageSquare className="w-4 h-4" />
            )}
            Send SMS Alert
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-white/90 backdrop-blur-xl border-red-200 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Expired</p>
              <p className="text-2xl font-bold text-red-600">{expired.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 bg-white/90 backdrop-blur-xl border-orange-200 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Bell className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Expiring Soon (≤7 days)</p>
              <p className="text-2xl font-bold text-orange-600">{expiringSoon.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 bg-white/90 backdrop-blur-xl border-blue-200 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Expiring (≤14 days)</p>
              <p className="text-2xl font-bold text-blue-600">{allExpiringItems.length}</p>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="expiring" className="space-y-6">
        <TabsList className="bg-white/80 border border-rose-200">
          <TabsTrigger value="expiring" className="data-[state=active]:bg-rose-100 data-[state=active]:text-rose-700">
            Expiring Soon ({expiringSoon.length})
          </TabsTrigger>
          <TabsTrigger value="expired" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-700">
            Expired ({expired.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expiring" className="space-y-4">
          {expiringSoon.length === 0 ? (
            <Card className="p-8 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md text-center">
              <Bell className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Items Expiring Soon</h3>
              <p className="text-gray-600">Great! There are no items expiring within the next 7 days.</p>
            </Card>
          ) : (
            expiringSoon.map((item) => (
              <Card
                key={item.id}
                className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 hover:border-rose-300 transition-all shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Bell className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.name}</h3>
                      <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                        <p className="text-gray-600">
                          <span className="text-gray-500">Sector:</span> {item.sector}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Batch:</span> {item.batchNumber}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Location:</span> {item.location}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Quantity:</span> {item.quantity} units
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Expiry:</span> {item.expiryDate.toLocaleDateString()}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Category:</span> {item.category}
                        </p>
                      </div>
                      <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <p className="text-sm text-orange-700">
                          <span className="font-semibold">AI Prediction:</span> High probability of wastage if not used
                          within {item.daysUntilExpiry} days. Consider discount or priority usage.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-orange-600">{item.daysUntilExpiry}</div>
                    <p className="text-sm text-gray-600">days left</p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="expired" className="space-y-4">
          {expired.length === 0 ? (
            <Card className="p-8 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md text-center">
              <Bell className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Expired Items</h3>
              <p className="text-gray-600">Great! There are no expired items in your inventory.</p>
            </Card>
          ) : (
            expired.map((item) => (
              <Card
                key={item.id}
                className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 hover:border-red-300 transition-all shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.name}</h3>
                      <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                        <p className="text-gray-600">
                          <span className="text-gray-500">Sector:</span> {item.sector}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Batch:</span> {item.batchNumber}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Location:</span> {item.location}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Quantity:</span> {item.quantity} units
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Expiry:</span> {item.expiryDate.toLocaleDateString()}
                        </p>
                        <p className="text-gray-600">
                          <span className="text-gray-500">Category:</span> {item.category}
                        </p>
                      </div>
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700">
                          <span className="font-semibold">Action Required:</span> This item has expired. Remove from
                          inventory immediately and update records for compliance.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-red-600">{item.daysOverdue}</div>
                    <p className="text-sm text-gray-600">days overdue</p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

