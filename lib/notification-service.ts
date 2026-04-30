import type { Item } from "@/types"

export interface NotificationChannel {
  id: string
  name: string
  type: "email" | "sms" | "whatsapp" | "push"
  enabled: boolean
  config: any
  priority: number
}

export interface Notification {
  id: string
  title: string
  message: string
  priority: "critical" | "high" | "medium" | "low"
  channels: ("email" | "sms" | "whatsapp" | "push")[]
  scheduledFor?: Date
  sentAt?: Date
  status: "pending" | "sent" | "failed" | "snoozed"
  recipients: string[]
  metadata?: {
    itemId?: string
    alertId?: string
    type?: string
  }
}

export interface NotificationPreferences {
  channels: {
    email: { enabled: boolean; address: string }
    sms: { enabled: boolean; number: string }
    whatsapp: { enabled: boolean; number: string }
    push: { enabled: boolean }
  }
  priorities: {
    critical: ("email" | "sms" | "whatsapp" | "push")[]
    high: ("email" | "sms" | "whatsapp" | "push")[]
    medium: ("email" | "sms" | "whatsapp" | "push")[]
    low: ("email" | "sms" | "whatsapp" | "push")[]
  }
  quietHours: {
    enabled: boolean
    start: string // "22:00"
    end: string // "08:00"
  }
  snooze: {
    duration: number // minutes
    maxSnoozes: number
  }
}

class NotificationService {
  private readonly NOTIFICATIONS_KEY = "expiry_notifications"
  private readonly PREFERENCES_KEY = "expiry_notification_preferences"
  private readonly CHANNELS_KEY = "expiry_notification_channels"

  // Get all notifications
  async getNotifications(): Promise<Notification[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.NOTIFICATIONS_KEY)
    if (!data) return []
    return JSON.parse(data).map((n: any) => ({
      ...n,
      scheduledFor: n.scheduledFor ? new Date(n.scheduledFor) : undefined,
      sentAt: n.sentAt ? new Date(n.sentAt) : undefined,
    }))
  }

  // Create notification
  async createNotification(notification: Omit<Notification, "id" | "status">): Promise<Notification> {
    const notifications = await this.getNotifications()
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      status: "pending",
    }

    notifications.push(newNotification)
    if (typeof window !== "undefined") {
      localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(notifications))
    }

    // Auto-send if not scheduled
    if (!newNotification.scheduledFor) {
      await this.sendNotification(newNotification.id)
    }

    return newNotification
  }

  // Send notification through all enabled channels
  async sendNotification(notificationId: string): Promise<{ success: boolean; results: any[] }> {
    const notifications = await this.getNotifications()
    const notification = notifications.find((n) => n.id === notificationId)

    if (!notification) {
      return { success: false, results: [] }
    }

    const results: any[] = []

    // Send through each channel
    for (const channel of notification.channels) {
      try {
        let result
        switch (channel) {
          case "email":
            result = await this.sendEmail(notification)
            break
          case "sms":
            result = await this.sendSMS(notification)
            break
          case "whatsapp":
            result = await this.sendWhatsApp(notification)
            break
          case "push":
            result = await this.sendPush(notification)
            break
        }
        results.push({ channel, success: true, result })
      } catch (error) {
        results.push({ channel, success: false, error })
      }
    }

    // Update notification status
    notification.status = results.every((r) => r.success) ? "sent" : "failed"
    notification.sentAt = new Date()

    if (typeof window !== "undefined") {
      localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(notifications))
    }

    return {
      success: results.every((r) => r.success),
      results,
    }
  }

  // Email notification
  private async sendEmail(notification: Notification): Promise<any> {
    console.log("[Smart Expiry] Sending email notification:", notification.title)
    // Simulate email sending
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          channel: "email",
          to: notification.recipients,
          subject: notification.title,
          body: notification.message,
          timestamp: new Date(),
        })
      }, 500)
    })
  }

  // SMS notification
  private async sendSMS(notification: Notification): Promise<any> {
    console.log("[Smart Expiry] Sending SMS notification:", notification.title)
    // Simulate SMS via Twilio
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          channel: "sms",
          to: notification.recipients,
          message: `${notification.title}: ${notification.message}`,
          timestamp: new Date(),
          provider: "Twilio",
        })
      }, 500)
    })
  }

  // WhatsApp notification
  private async sendWhatsApp(notification: Notification): Promise<any> {
    console.log("[Smart Expiry] Sending WhatsApp notification:", notification.title)
    // Simulate WhatsApp via Twilio API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          channel: "whatsapp",
          to: notification.recipients,
          message: `*${notification.title}*\n${notification.message}`,
          timestamp: new Date(),
          provider: "Twilio WhatsApp API",
        })
      }, 500)
    })
  }

  // Push notification
  private async sendPush(notification: Notification): Promise<any> {
    console.log("[Smart Expiry] Sending push notification:", notification.title)
    // Simulate browser push notification
    if (typeof window !== "undefined" && "Notification" in window) {
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        new Notification(notification.title, {
          body: notification.message,
          icon: "/placeholder.svg?height=128&width=128",
          badge: "/placeholder.svg?height=96&width=96",
        })
      }
    }
    return {
      channel: "push",
      permission: "granted",
      timestamp: new Date(),
    }
  }

  // Snooze notification
  async snoozeNotification(notificationId: string, minutes: number): Promise<void> {
    const notifications = await this.getNotifications()
    const notification = notifications.find((n) => n.id === notificationId)

    if (notification) {
      notification.status = "snoozed"
      notification.scheduledFor = new Date(Date.now() + minutes * 60 * 1000)

      if (typeof window !== "undefined") {
        localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(notifications))
      }

      // Schedule to send after snooze
      setTimeout(
        () => {
          this.sendNotification(notificationId)
        },
        minutes * 60 * 1000,
      )
    }
  }

  // Get notification preferences
  async getPreferences(): Promise<NotificationPreferences> {
    if (typeof window === "undefined") {
      return this.getDefaultPreferences()
    }
    const data = localStorage.getItem(this.PREFERENCES_KEY)
    if (!data) return this.getDefaultPreferences()
    return JSON.parse(data)
  }

  // Save notification preferences
  async savePreferences(preferences: NotificationPreferences): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.PREFERENCES_KEY, JSON.stringify(preferences))
    }
  }

  private getDefaultPreferences(): NotificationPreferences {
    return {
      channels: {
        email: { enabled: true, address: "" },
        sms: { enabled: false, number: "" },
        whatsapp: { enabled: false, number: "" },
        push: { enabled: true },
      },
      priorities: {
        critical: ["email", "sms", "whatsapp", "push"],
        high: ["email", "push"],
        medium: ["email"],
        low: ["push"],
      },
      quietHours: {
        enabled: false,
        start: "22:00",
        end: "08:00",
      },
      snooze: {
        duration: 30,
        maxSnoozes: 3,
      },
    }
  }

  // Auto-generate notifications for expiring items
  async generateExpiryNotifications(items: Item[]): Promise<void> {
    const today = new Date()
    const preferences = await this.getPreferences()

    for (const item of items) {
      const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      let priority: "critical" | "high" | "medium" | "low" = "low"
      let shouldNotify = false

      if (daysUntilExpiry <= 0) {
        priority = "critical"
        shouldNotify = true
      } else if (daysUntilExpiry <= 3) {
        priority = "critical"
        shouldNotify = true
      } else if (daysUntilExpiry <= 7) {
        priority = "high"
        shouldNotify = true
      } else if (daysUntilExpiry <= 14) {
        priority = "medium"
        shouldNotify = true
      }

      if (shouldNotify) {
        const existingNotifications = await this.getNotifications()
        const alreadyNotified = existingNotifications.some((n) => n.metadata?.itemId === item.id && n.status === "sent")

        if (!alreadyNotified) {
          await this.createNotification({
            title: `Expiry Alert: ${item.name}`,
            message:
              daysUntilExpiry <= 0
                ? `${item.name} has expired! Immediate action required.`
                : `${item.name} expires in ${daysUntilExpiry} days. Location: ${item.location}`,
            priority,
            channels: preferences.priorities[priority],
            recipients: [preferences.channels.email.address],
            metadata: {
              itemId: item.id,
              type: "expiry-alert",
            },
          })
        }
      }
    }
  }

  // Get notification channels configuration
  async getChannels(): Promise<NotificationChannel[]> {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.CHANNELS_KEY)
    if (!data) {
      const defaultChannels: NotificationChannel[] = [
        {
          id: "email",
          name: "Email",
          type: "email",
          enabled: true,
          config: { smtpServer: "", port: 587 },
          priority: 1,
        },
        {
          id: "sms",
          name: "SMS (Twilio)",
          type: "sms",
          enabled: false,
          config: { accountSid: "", authToken: "", fromNumber: "" },
          priority: 2,
        },
        {
          id: "whatsapp",
          name: "WhatsApp (Twilio)",
          type: "whatsapp",
          enabled: false,
          config: { accountSid: "", authToken: "", fromNumber: "whatsapp:+" },
          priority: 3,
        },
        {
          id: "push",
          name: "Push Notifications",
          type: "push",
          enabled: true,
          config: {},
          priority: 4,
        },
      ]
      return defaultChannels
    }
    return JSON.parse(data)
  }
}

export const notificationService = new NotificationService()
