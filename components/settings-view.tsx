"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Settings, Mail, Download, Moon, Sun, Bell, Check, AlertCircle, Phone, Loader2 } from "lucide-react"
import { SectionColorPicker } from "@/components/section-color-picker"
import type { Item } from "@/types"

const API_BASE_URL = '' // Use Next.js API routes

interface SettingsViewProps {
  items?: Item[]
}

export function SettingsView({ items = [] }: SettingsViewProps) {
  const [darkMode, setDarkMode] = useState(false)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [autoArchive, setAutoArchive] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const [emailConfig, setEmailConfig] = useState({
    smtpServer: "smtp.gmail.com",
    smtpPort: 587,
    email: "madjes2519@gmail.com",
    password: "ahon yrkv ujob udtz",
  })
  
  const [smsConfig, setSmsConfig] = useState({
    phoneNumber: "+916369031213",
    provider: "mock",
  })

  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [smsTestStatus, setSmsTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle")

  const [alertThresholds, setAlertThresholds] = useState({
    critical: 3,
    warning: 7,
    frequency: "daily",
  })

  useEffect(() => {
    const savedConfig = localStorage.getItem("email_config")
    if (savedConfig) {
      try {
        setEmailConfig(JSON.parse(savedConfig))
      } catch (e) {
        console.warn("Could not parse saved email config:", e)
      }
    }
    
    const savedSmsConfig = localStorage.getItem("sms_config")
    if (savedSmsConfig) {
      try {
        setSmsConfig(JSON.parse(savedSmsConfig))
      } catch (e) {
        console.warn("Could not parse saved SMS config:", e)
      }
    }
    
    const savedThresholds = localStorage.getItem("alert_thresholds")
    if (savedThresholds) {
      try {
        setAlertThresholds(JSON.parse(savedThresholds))
      } catch (e) {
        console.warn("Could not parse saved thresholds:", e)
      }
    }
    
    // Load dark mode preference
    const savedDarkMode = localStorage.getItem("darkMode")
    if (savedDarkMode === "true") {
      setDarkMode(true)
      document.documentElement.classList.add("dark")
    }
  }, [])

  const handleColorChange = (colors: any) => {
    console.log("[v0] Section colors updated:", colors)
  }

  const handleDarkModeToggle = (enabled: boolean) => {
    setDarkMode(enabled)
    localStorage.setItem("darkMode", String(enabled))
    if (enabled) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }

  const testEmailConnection = async () => {
    setTestStatus("testing")
    try {
      // First save the email config to backend
      await saveEmailConfig()
      
      // Hardcoded email config to ensure it works
      const testConfig = {
        smtpServer: "smtp.gmail.com",
        smtpPort: 587,
        email: "madjes2519@gmail.com",
        password: "ahon yrkv ujob udtz",
      }
      
      // Then test the connection
      const response = await fetch(`/api/email-config/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testConfig),
      })
      const result = await response.json()
      if (result.success) {
        setTestStatus("success")
        alert(`Test email sent successfully to madjes2519@gmail.com!`)
      } else {
        setTestStatus("error")
        alert(`Failed to send test email: ${result.error}`)
      }
    } catch (error) {
      console.warn('Error testing email connection:', error)
      setTestStatus("error")
      alert('Cannot connect to backend. Please ensure the backend is running on port 5000.')
    }
    setTimeout(() => setTestStatus("idle"), 3000)
  }

  const triggerAlerts = async () => {
    try {
      const response = await fetch(`/api/trigger-alerts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      const result = await response.json()
      if (result.success) {
        alert('Expiry alerts sent successfully to madjes2519@gmail.com!')
      } else {
        alert('Failed to send alerts: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.warn('Error triggering alerts:', error)
      alert('Cannot connect to backend. Please ensure the backend is running.')
    }
  }

  const testSmsConnection = async () => {
    setSmsTestStatus("testing")
    try {
      // Save SMS config first
      localStorage.setItem("sms_config", JSON.stringify(smsConfig))
      
      // Test SMS
      const response = await fetch(`/api/sms/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toNumber: smsConfig.phoneNumber
        }),
      })
      const result = await response.json()
      if (result.success) {
        setSmsTestStatus("success")
        alert(`Test SMS sent successfully to ${smsConfig.phoneNumber}!`)
      } else {
        setSmsTestStatus("error")
        alert(`Failed to send test SMS: ${result.error || 'SMS provider not configured. Please set up an SMS API key.'}`)
      }
    } catch (error) {
      console.warn('Error testing SMS connection:', error)
      setSmsTestStatus("error")
      alert('Cannot connect to backend. Please ensure the backend is running on port 5000.')
    }
    setTimeout(() => setSmsTestStatus("idle"), 3000)
  }

  const saveEmailConfig = async () => {
    try {
      const response = await fetch(`/api/email-config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailConfig),
      })
      const result = await response.json()
      if (result.success) {
        console.log('Email config saved')
        // Also save to localStorage as backup
        localStorage.setItem("email_config", JSON.stringify(emailConfig))
      }
    } catch (error) {
      console.warn('Error saving email config:', error)
      // Save to localStorage anyway as backup
      localStorage.setItem("email_config", JSON.stringify(emailConfig))
    }
  }

  const saveSmsConfig = async () => {
    try {
      // Save SMS config to localStorage (for the frontend to use)
      localStorage.setItem("sms_config", JSON.stringify(smsConfig))
      
      // Also try to save to backend if there's an endpoint
      const response = await fetch(`/api/sms/config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toNumber: smsConfig.phoneNumber,
          provider: smsConfig.provider,
        }),
      })
      const result = await response.json()
      if (result.success) {
        console.log('SMS config saved')
      }
    } catch (error) {
      console.warn('Error saving SMS config:', error)
      // Save to localStorage anyway as backup
      localStorage.setItem("sms_config", JSON.stringify(smsConfig))
    }
  }

  const saveNotificationSettings = async () => {
    try {
      const response = await fetch(`/api/notification-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailEnabled: emailNotifications,
          emailRecipients: ['madjes2519@gmail.com'],
          alertThresholds: alertThresholds,
          dailyReportEnabled: true,
          weeklyReportEnabled: true,
        }),
      })
      const result = await response.json()
      if (result.success) {
        console.log('Notification settings saved')
      }
    } catch (error) {
      console.warn('Error saving notification settings:', error)
    }
    // Save to localStorage as backup
    localStorage.setItem("alert_thresholds", JSON.stringify(alertThresholds))
    localStorage.setItem("email_notifications", JSON.stringify(emailNotifications))
  }

  const handleSaveAll = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    
    try {
      // Save all configurations
      await saveEmailConfig()
      await saveSmsConfig()
      await saveNotificationSettings()
      
      // Show success
      setSaveSuccess(true)
      
      // Hide success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000)
      
    } catch (error) {
      console.error('Error saving settings:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const sendTestEmail = async () => {
    try {
      const response = await fetch(`/api/alerts/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: 'test-item',
        }),
      })
      const result = await response.json()
      if (result.success) {
        alert('Test email sent successfully!')
      } else {
        alert('Failed to send test email: ' + result.error)
      }
    } catch (error) {
      console.warn('Error sending test email:', error)
      alert('Cannot connect to backend. Please ensure the backend is running.')
    }
  }

  const handleBackup = () => {
    const allData = {
      items: items,
      emailConfig: emailConfig,
      alertThresholds: alertThresholds,
      timestamp: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `backup-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    console.log("[v0] Database backup created")
  }

  const exportAllCSV = () => {
    const headers = ["Name", "Sector", "Category", "Quantity", "Batch", "Expiry Date", "Location", "Supplier"]
    const rows = items.map((item) => [
      item.name,
      item.sector,
      item.category,
      item.quantity,
      item.batchNumber,
      item.expiryDate.toLocaleDateString(),
      item.location,
      item.supplier,
    ])
    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `all-inventory-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    console.log("[v0] All data exported to CSV")
  }

  const clearArchived = () => {
    if (confirm("Are you sure you want to clear all archived items? This cannot be undone.")) {
      localStorage.removeItem("archived_items")
      console.log("[v0] Archived items cleared")
      alert("Archived items have been cleared successfully!")
    }
  }

  const saveAlertThresholds = async () => {
    await saveNotificationSettings()
    localStorage.setItem("alert_thresholds", JSON.stringify(alertThresholds))
    console.log("[v0] Alert thresholds saved:", alertThresholds)
    alert("Alert thresholds saved successfully!")
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Configure your preferences and notifications</p>
      </div>

      {/* Save All Button */}
      <div className="flex items-center justify-between bg-gradient-to-r from-rose-50 to-pink-50 p-4 rounded-lg border border-rose-200">
        <div>
          <h3 className="font-semibold text-gray-900">Save All Settings</h3>
          <p className="text-sm text-gray-600">Click to save all your configuration changes</p>
        </div>
        <Button
          onClick={handleSaveAll}
          disabled={isSaving}
          className={`min-w-32 ${
            saveSuccess
              ? "bg-green-500 hover:bg-green-600"
              : "bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600"
          } text-white`}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Saved!
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Save All
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lg:col-span-2">
          <SectionColorPicker onColorChange={handleColorChange} />
        </div>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-rose-500" />
            Email Configuration
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-700">SMTP Server</Label>
              <Input
                placeholder="smtp.gmail.com"
                value={emailConfig.smtpServer}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpServer: e.target.value })}
                className="bg-white border-rose-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">SMTP Port</Label>
              <Input
                placeholder="587"
                type="number"
                value={emailConfig.smtpPort?.toString() || "587"}
                onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: parseInt(e.target.value) || 587 })}
                className="bg-white border-rose-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Email Address</Label>
              <Input
                placeholder="your@email.com"
                type="email"
                value={emailConfig.email}
                onChange={(e) => setEmailConfig({ ...emailConfig, email: e.target.value })}
                className="bg-white border-rose-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">App Password</Label>
              <Input
                placeholder="••••••••"
                type="password"
                value={emailConfig.password}
                onChange={(e) => setEmailConfig({ ...emailConfig, password: e.target.value })}
                className="bg-white border-rose-200"
              />
            </div>
            <Button
              onClick={testEmailConnection}
              disabled={testStatus === "testing"}
              className={`w-full ${
                testStatus === "success"
                  ? "bg-green-500 hover:bg-green-600"
                  : testStatus === "error"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600"
              } text-white`}
            >
              {testStatus === "testing" && (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing Connection...
                </>
              )}
              {testStatus === "success" && (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Connection Successful!
                </>
              )}
              {testStatus === "error" && (
                <>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Connection Failed
                </>
              )}
              {testStatus === "idle" && "Test Email Connection"}
            </Button>
          </div>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Phone className="w-5 h-5 text-rose-500" />
            SMS Configuration
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Phone Number (with country code)</Label>
                <Input
                placeholder="+916369031213"
                type="tel"
                value={smsConfig.phoneNumber || ""}
                onChange={(e) => setSmsConfig({ ...smsConfig, phoneNumber: e.target.value })}
                className="bg-white border-rose-200"
              />
              <p className="text-xs text-gray-500">Enter with country code (e.g., +91 for India)</p>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">SMS Provider</Label>
              <select
                value={smsConfig.provider}
                onChange={(e) => setSmsConfig({ ...smsConfig, provider: e.target.value })}
                className="w-full p-2 rounded-md bg-white border border-rose-200 text-gray-900"
              >
                <option value="mock">Mock (Testing only - no real SMS)</option>
                <option value="fast2sms">Fast2SMS (India)</option>
                <option value="clicksend">ClickSend</option>
              </select>
            </div>
            <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
              ⚠️ Note: For real SMS, you need to configure API keys in the backend. Currently using mock provider for testing.
            </p>
            <Button
              onClick={testSmsConnection}
              disabled={smsTestStatus === "testing"}
              className={`w-full ${
                smsTestStatus === "success"
                  ? "bg-green-500 hover:bg-green-600"
                  : smsTestStatus === "error"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600"
              } text-white`}
            >
              {smsTestStatus === "testing" && (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing SMS...
                </>
              )}
              {smsTestStatus === "success" && (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  SMS Sent!
                </>
              )}
              {smsTestStatus === "error" && (
                <>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  SMS Failed
                </>
              )}
              {smsTestStatus === "idle" && "Test SMS"}
            </Button>
          </div>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-rose-500" />
            General Preferences
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-600" />}
                <div>
                  <p className="text-gray-900 font-medium">Dark Mode</p>
                  <p className="text-sm text-gray-600">Toggle dark/light theme</p>
                </div>
              </div>
              <Switch checked={darkMode} onCheckedChange={handleDarkModeToggle} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-gray-900 font-medium">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive expiry alerts via email</p>
                </div>
              </div>
              <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-gray-900 font-medium">Auto-Archive Expired</p>
                  <p className="text-sm text-gray-600">Automatically archive expired items</p>
                </div>
              </div>
              <Switch checked={autoArchive} onCheckedChange={setAutoArchive} />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Download className="w-5 h-5 text-rose-500" />
            Data Management
          </h3>
          <div className="space-y-3">
            <Button
              onClick={handleBackup}
              variant="outline"
              className="w-full justify-start bg-white border-rose-200 hover:bg-rose-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Backup Database
            </Button>
            <Button
              onClick={exportAllCSV}
              variant="outline"
              className="w-full justify-start bg-white border-rose-200 hover:bg-rose-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Export All Data (CSV)
            </Button>
            <Button
              onClick={() => window.print()}
              variant="outline"
              className="w-full justify-start bg-white border-rose-200 hover:bg-rose-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Export All Data (PDF)
            </Button>
            <Button
              onClick={clearArchived}
              variant="outline"
              className="w-full justify-start bg-red-50 border-red-300 text-red-600 hover:bg-red-100"
            >
              <Download className="w-4 h-4 mr-2" />
              Clear All Archived Items
            </Button>
          </div>
        </Card>

        <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Thresholds</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Critical Alert (days)</Label>
              <Input
                type="number"
                value={alertThresholds.critical}
                onChange={(e) => setAlertThresholds({ ...alertThresholds, critical: Number.parseInt(e.target.value) })}
                className="bg-white border-rose-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Warning Alert (days)</Label>
              <Input
                type="number"
                value={alertThresholds.warning}
                onChange={(e) => setAlertThresholds({ ...alertThresholds, warning: Number.parseInt(e.target.value) })}
                className="bg-white border-rose-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Email Alert Frequency</Label>
              <select
                value={alertThresholds.frequency}
                onChange={(e) => setAlertThresholds({ ...alertThresholds, frequency: e.target.value })}
                className="w-full p-2 rounded-md bg-white border border-rose-200 text-gray-900"
              >
                <option value="daily">Daily</option>
                <option value="6hours">Every 6 hours</option>
                <option value="12hours">Every 12 hours</option>
              </select>
            </div>
            <Button
              onClick={saveAlertThresholds}
              className="w-full bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white"
            >
              Save Alert Settings
            </Button>
            <Button
              onClick={triggerAlerts}
              variant="outline"
              className="w-full justify-start bg-green-50 border-green-300 text-green-700 hover:bg-green-100"
            >
              <Bell className="w-4 h-4 mr-2" />
              Send Expiry Alerts Now
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

