import type { Item, EmailAlert, EmailConfig, NotificationSettings } from "@/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

class EmailService {
  private async apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return response.json()
    } catch (error) {
      // Check if it's a network error (failed to fetch)
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.warn('[Email] Backend server not accessible')
        throw new Error('NETWORK_ERROR')
      }
      // Re-throw other errors
      throw error
    }
  }

  async sendExpiryAlert(item: Item, daysUntilExpiry: number): Promise<boolean> {
    try {
      const response = await this.apiRequest<{ success: boolean }>('/email-alerts/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: item.id,
        }),
      })

      return response.success
    } catch (error) {
      console.warn('Error sending expiry alert:', error)
      return false
    }
  }

  async sendBatchExpiryAlerts(items: Item[]): Promise<number> {
    try {
      // Filter items that are expiring within 14 days
      const today = new Date();
      const cutoffDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
      
      const expiringItems = items.filter(item => {
        const expiryDate = new Date(item.expiryDate);
        return expiryDate >= today && expiryDate <= cutoffDate;
      });

      const response = await this.apiRequest<{ success: boolean; sentCount: number }>('/email-alerts/send-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: expiringItems,
          recipient: 'madjes2519@gmail.com'
        }),
      })

      return response.success ? (response.sentCount || 0) : 0
    } catch (error) {
      console.warn('Error sending batch alerts:', error)
      return 0
    }
  }

  async sendDailyReport(): Promise<boolean> {
    try {
      const response = await this.apiRequest<{ success: boolean }>('/email-alerts/send-daily-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      return response.success
    } catch (error) {
      console.warn('Error sending daily report:', error)
      return false
    }
  }

  async testEmailConnection(config: EmailConfig): Promise<boolean> {
    try {
      const response = await this.apiRequest<{ success: boolean }>('/email-config/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      })

      return response.success
    } catch (error) {
      console.warn('Error testing email connection:', error)
      return false
    }
  }

  private getDaysUntilExpiry(expiryDate: Date): number {
    const now = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - now.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  private getUrgencyLevel(days: number, settings: NotificationSettings): string {
    if (days <= settings.alertThresholds.critical) return "🔴 CRITICAL"
    if (days <= settings.alertThresholds.warning) return "🟡 WARNING"
    return "🔵 INFO"
  }

  private generateEmailBody(item: Item, daysUntilExpiry: number): string {
    return `
Dear Team,

This is an automated alert from the Expiry Alert System.

⚠️ PRODUCT EXPIRING SOON

Product Details:
- Name: ${item.name}
- Batch Number: ${item.batchNumber}
- Sector: ${item.sector.toUpperCase()}
- Category: ${item.category}
- Location: ${item.location}
- Storage Type: ${item.storageType}
- Quantity: ${item.quantity}
- Expiry Date: ${new Date(item.expiryDate).toLocaleDateString()}
- Days Until Expiry: ${daysUntilExpiry}

Supplier: ${item.supplier}

Action Required:
${daysUntilExpiry <= 3 ? "⚠️ URGENT: Please take immediate action!" : "Please review and take appropriate action."}

---
This is an automated message from AI-Based Smart Expiry Alert System
    `.trim()
  }

  private generateDailyReportBody(items: Item[]): string {
    const critical = items.filter((i) => this.getDaysUntilExpiry(i.expiryDate) <= 3)
    const warning = items.filter((i) => {
      const days = this.getDaysUntilExpiry(i.expiryDate)
      return days > 3 && days <= 7
    })
    const info = items.filter((i) => this.getDaysUntilExpiry(i.expiryDate) > 7)

    return `
Daily Expiry Alert Report
Generated: ${new Date().toLocaleString()}

📊 SUMMARY
- Critical (≤3 days): ${critical.length} items
- Warning (4-7 days): ${warning.length} items
- Info (8-14 days): ${info.length} items
- Total: ${items.length} items

${
  critical.length > 0
    ? `
🔴 CRITICAL ITEMS (Expiring in 3 days or less):
${critical.map((item) => `- ${item.name} (${item.batchNumber}) - ${this.getDaysUntilExpiry(item.expiryDate)} days`).join("\n")}
`
    : ""
}

${
  warning.length > 0
    ? `
🟡 WARNING ITEMS (Expiring in 4-7 days):
${warning.map((item) => `- ${item.name} (${item.batchNumber}) - ${this.getDaysUntilExpiry(item.expiryDate)} days`).join("\n")}
`
    : ""
}

${
  info.length > 0
    ? `
🔵 INFO ITEMS (Expiring in 8-14 days):
${info.map((item) => `- ${item.name} (${item.batchNumber}) - ${this.getDaysUntilExpiry(item.expiryDate)} days`).join("\n")}
`
    : ""
}

---
This is an automated report from AI-Based Smart Expiry Alert System
    `.trim()
  }
}

const emailService = new EmailService()
export { emailService }
export default EmailService
