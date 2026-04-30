"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bell, Mail, MessageSquare, Save, TestTube, Phone, CheckCircle, AlertCircle, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const API_BASE_URL = '' // Use Next.js API routes

interface NotificationSettings {
  emailEnabled: boolean
  emailRecipients: string[]
  alertThresholds: {
    critical: number
    warning: number
    info: number
  }
  dailyReportEnabled: boolean
  weeklyReportEnabled: boolean
}

interface SMSConfig {
  provider: string
  to_number: string
  configured: boolean
}

interface Channel {
  id: string
  name: string
  type: string
  priority: number
  enabled: boolean
}

export function NotificationsManagement() {
  const { toast } = useToast()
  
  const [settings, setSettings] = useState<NotificationSettings>({
    emailEnabled: true,
    emailRecipients: ['madjes2519@gmail.com'],
    alertThresholds: { critical: 3, warning: 7, info: 14 },
    dailyReportEnabled: true,
    weeklyReportEnabled: true,
  })

  const [smsConfig, setSmsConfig] = useState<SMSConfig>({
    provider: "twilio",
    to_number: "",
    configured: false,
  })

  const [emailTestStatus, setEmailTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [smsTestStatus, setSmsTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [activeTab, setActiveTab] = useState<"preferences" | "channels">("preferences")

  const [channels, setChannels] = useState<Channel[]>([
    { id: "1", name: "Email", type: "email", priority: 1, enabled: true },
    { id: "2", name: "SMS", type: "sms", priority: 2, enabled: false },
    { id: "3", name: "Push Notifications", type: "push", priority: 3, enabled: false },
  ])

  useEffect(() => {
    loadSettings()
    loadSmsConfig()
  }, [])

  const loadSettings = async () => {
    try {
      const response = await fetch(`/api/notification-settings`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data.success && data.data) {
        setSettings({
          emailEnabled: data.data.emailEnabled ?? true,
          emailRecipients: data.data.emailRecipients || ['madjes2519@gmail.com'],
          alertThresholds: data.data.alertThresholds || { critical: 3, warning: 7, info: 14 },
          dailyReportEnabled: data.data.dailyReportEnabled ?? true,
          weeklyReportEnabled: data.data.weeklyReportEnabled ?? true,
        })
      }
    } catch (error) {
      console.log("Using default notification settings - backend unavailable")
      // Settings already have defaults, no action needed
    }
  }

  const loadSmsConfig = async () => {
    try {
      const response = await fetch(`/api/sms/config`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data) {
        setSmsConfig({
          provider: data.provider || "twilio",
          to_number: data.to_number || "",
          configured: data.configured || false,
        })
      }
    } catch (error) {
      console.log("Using default SMS config - backend unavailable")
      // SMS config already has defaults, no action needed
    }
  }

  const saveSettings = async () => {
    try {
      const response = await fetch(`/api/notification-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await response.json()
      
      if (data.success) {
        toast({
          title: "Settings Saved",
          description: "Notification preferences have been saved successfully.",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to save notification settings.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error saving notification settings:", error)
      toast({
        title: "Backend Not Available",
        description: "Cannot connect to backend server. Settings saved locally.",
      })
      localStorage.setItem('notification_settings', JSON.stringify(settings))
    }
  }

  const saveSmsConfig = async () => {
    try {
      const response = await fetch(`/api/sms/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smsConfig),
      })
      const data = await response.json()
      
      if (data.success) {
        toast({
          title: "SMS Config Saved",
          description: "SMS configuration has been saved successfully.",
        })
      }
    } catch (error) {
      console.error("Error saving SMS config:", error)
      toast({
        title: "Backend Not Available",
        description: "Cannot connect to backend server. Config saved locally.",
      })
      localStorage.setItem('sms_config', JSON.stringify(smsConfig))
    }
  }

  const testEmailConnection = async () => {
    setEmailTestStatus("testing")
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

      const response = await fetch(`/api/email-config/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtpServer: "smtp.gmail.com",
          smtpPort: 587,
          email: "madjes2519@gmail.com",
          password: "ahon yrkv ujob udtz",
        }),
      })
      const data = await response.json()
      
      if (data.success) {
        setEmailTestStatus("success")
        toast({
          title: "Email Test Successful",
          description: "Test email sent successfully to madjes2519@gmail.com",
        })
      } else {
        setEmailTestStatus("error")
        toast({
          title: "Email Test Failed",
          description: data.error || "Failed to send test email",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error testing email:", error)
      setEmailTestStatus("error")
      toast({
        title: "Connection Failed",
        description: "Cannot connect to backend server. Please ensure backend is running.",
        variant: "destructive",
      })
    }
    setTimeout(() => setEmailTestStatus("idle"), 3000)
  }

  const testSmsConnection = async () => {
    setSmsTestStatus("testing")
    try {
      await fetch(`/api/sms/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smsConfig),
      })

      const response = await fetch(`/api/sms/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smsConfig),
      })
      const data = await response.json()
      
      if (data.success) {
        setSmsTestStatus("success")
        toast({
          title: "SMS Test Successful",
          description: "Test SMS sent successfully",
        })
      } else {
        setSmsTestStatus("error")
        toast({
          title: "SMS Test Failed",
          description: data.error || "Failed to send test SMS",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error testing SMS:", error)
      setSmsTestStatus("error")
      toast({
        title: "Connection Failed",
        description: "Cannot connect to backend server. Please ensure backend is running.",
        variant: "destructive",
      })
    }
    setTimeout(() => setSmsTestStatus("idle"), 3000)
  }

  const handleSendTest = async (channelType: string) => {
    if (channelType === "email") {
      await testEmailConnection()
    } else if (channelType === "sms") {
      await testSmsConnection()
    }
  }

  const getChannelIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="w-5 h-5 text-rose-500" />
      case "sms":
        return <MessageSquare className="w-5 h-5 text-rose-500" />
      case "push":
        return <Bell className="w-5 h-5 text-rose-500" />
      default:
        return <Bell className="w-5 h-5 text-rose-500" />
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Notifications</h1>
        <p className="text-gray-600">Manage your notification preferences and channels</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-4">
        <Button
          variant={activeTab === "preferences" ? "default" : "outline"}
          onClick={() => setActiveTab("preferences")}
          className={activeTab === "preferences" ? "bg-gradient-to-r from-rose-400 to-pink-500 text-white" : ""}
        >
          <Bell className="w-4 h-4 mr-2" />
          Preferences
        </Button>
        <Button
          variant={activeTab === "channels" ? "default" : "outline"}
          onClick={() => setActiveTab("channels")}
          className={activeTab === "channels" ? "bg-gradient-to-r from-rose-400 to-pink-500 text-white" : ""}
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Channels
        </Button>
      </div>

      {/* Preferences Tab */}
      {activeTab === "preferences" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-rose-500" />
              Email Notifications
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Email Alerts</p>
                  <p className="text-sm text-gray-600">Receive expiry alerts via email</p>
                </div>
                <Switch
                  checked={settings.emailEnabled}
                  onCheckedChange={(checked) => setSettings({ ...settings, emailEnabled: checked })}
                />
              </div>
              
              {settings.emailEnabled && (
                <>
                  <div className="space-y-2">
                    <Label className="text-gray-700">Recipients (comma separated)</Label>
                    <Input
                      value={settings.emailRecipients.join(", ")}
                      onChange={(e) => setSettings({ 
                        ...settings, 
                        emailRecipients: e.target.value.split(",").map(s => s.trim()) 
                      })}
                      placeholder="email@example.com"
                      className="bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2">
                      <Label className="text-gray-700 text-xs">Critical (days)</Label>
                      <Input
                        type="number"
                        value={settings.alertThresholds.critical}
                        onChange={(e) => setSettings({
                          ...settings,
                          alertThresholds: { ...settings.alertThresholds, critical: parseInt(e.target.value) }
                        })}
                        className="bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700 text-xs">Warning (days)</Label>
                      <Input
                        type="number"
                        value={settings.alertThresholds.warning}
                        onChange={(e) => setSettings({
                          ...settings,
                          alertThresholds: { ...settings.alertThresholds, warning: parseInt(e.target.value) }
                        })}
                        className="bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-700 text-xs">Info (days)</Label>
                      <Input
                        type="number"
                        value={settings.alertThresholds.info}
                        onChange={(e) => setSettings({
                          ...settings,
                          alertThresholds: { ...settings.alertThresholds, info: parseInt(e.target.value) }
                        })}
                        className="bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="font-medium text-gray-900">Daily Report</p>
                      <p className="text-sm text-gray-600">Receive daily inventory summary</p>
                    </div>
                    <Switch
                      checked={settings.dailyReportEnabled}
                      onCheckedChange={(checked) => setSettings({ ...settings, dailyReportEnabled: checked })}
                    />
                  </div>

                  <Button
                    onClick={testEmailConnection}
                    disabled={emailTestStatus === "testing"}
                    variant="outline"
                    className={`w-full ${
                      emailTestStatus === "success" ? "border-green-500 text-green-600 hover:bg-green-50" :
                      emailTestStatus === "error" ? "border-red-500 text-red-600 hover:bg-red-50" : ""
                    }`}
                  >
                    {emailTestStatus === "testing" && <TestTube className="w-4 h-4 mr-2 animate-spin" />}
                    {emailTestStatus === "success" && <CheckCircle className="w-4 h-4 mr-2" />}
                    {emailTestStatus === "error" && <AlertCircle className="w-4 h-4 mr-2" />}
                    {emailTestStatus === "idle" ? "Test Email" : 
                     emailTestStatus === "testing" ? "Testing..." :
                     emailTestStatus === "success" ? "Sent!" : "Failed"}
                  </Button>
                </>
              )}
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-rose-500" />
              SMS Notifications
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700">SMS Provider</Label>
                <Select
                  value={smsConfig.provider}
                  onValueChange={(value) => setSmsConfig({ ...smsConfig, provider: value })}
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="twilio">Twilio</SelectItem>
                    <SelectItem value="aws_sns">AWS SNS</SelectItem>
                    <SelectItem value="vonage">Vonage</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Phone Number</Label>
                <Input
                  type="tel"
                  placeholder="+1234567890"
                  value={smsConfig.to_number}
                  onChange={(e) => setSmsConfig({ ...smsConfig, to_number: e.target.value })}
                  className="bg-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="font-medium text-gray-900">SMS Alerts</p>
                  <p className="text-sm text-gray-600">Receive expiry alerts via SMS</p>
                </div>
                <Switch
                  checked={smsConfig.configured}
                  onCheckedChange={(checked) => setSmsConfig({ ...smsConfig, configured: checked })}
                />
              </div>

              {smsConfig.configured && (
                <Button
                  onClick={testSmsConnection}
                  disabled={smsTestStatus === "testing"}
                  variant="outline"
                  className={`w-full ${
                    smsTestStatus === "success" ? "border-green-500 text-green-600 hover:bg-green-50" :
                    smsTestStatus === "error" ? "border-red-500 text-red-600 hover:bg-red-50" : ""
                  }`}
                >
                  {smsTestStatus === "testing" && <TestTube className="w-4 h-4 mr-2 animate-spin" />}
                  {smsTestStatus === "success" && <CheckCircle className="w-4 h-4 mr-2" />}
                  {smsTestStatus === "error" && <AlertCircle className="w-4 h-4 mr-2" />}
                  {smsTestStatus === "idle" ? "Test SMS" : 
                   smsTestStatus === "testing" ? "Testing..." :
                   smsTestStatus === "success" ? "Sent!" : "Failed"}
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur-xl border-rose-200 lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Save className="w-5 h-5 text-rose-500" />
              Save Settings
            </h3>
            <p className="text-gray-600 mb-4">Make sure to save your notification preferences to apply changes.</p>
            <div className="flex gap-3">
              <Button
                onClick={saveSettings}
                className="bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Notification Settings
              </Button>
              <Button
                onClick={saveSmsConfig}
                variant="outline"
                className="border-rose-300 hover:bg-rose-50"
              >
                <Save className="w-4 h-4 mr-2" />
                Save SMS Config
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Channels Tab */}
      {activeTab === "channels" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {channels.map((channel) => (
            <Card key={channel.id} className="p-6 bg-white/80 backdrop-blur-xl border-rose-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getChannelIcon(channel.type)}
                  <div>
                    <h3 className="font-semibold text-gray-900">{channel.name}</h3>
                    <p className="text-sm text-gray-600">Priority: {channel.priority}</p>
                  </div>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    channel.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {channel.enabled ? "Active" : "Inactive"}
                </div>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-600">Enable Channel</span>
                <Switch
                  checked={channel.enabled}
                  onCheckedChange={(checked) => {
                    setChannels(channels.map(c => 
                      c.id === channel.id ? { ...c, enabled: checked } : c
                    ))
                  }}
                />
              </div>
              <Button
                onClick={() => handleSendTest(channel.type)}
                size="sm"
                variant="outline"
                className="w-full bg-white text-gray-700 hover:bg-rose-50"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Test
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

