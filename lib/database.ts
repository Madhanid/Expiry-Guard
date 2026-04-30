import type { Item, AuditLog, EmailAlert, User, EmailConfig, NotificationSettings } from "@/types"

// Use Next.js API routes which proxy to Flask backend
const API_BASE_URL = '' // Empty means relative path (/api/...)

class DatabaseService {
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
        throw new Error(`API request failed: ${response.status} ${response.statusText}`)
      }

      return response.json()
    } catch (error) {
      // Check if it's a network error (failed to fetch)
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.warn('[DB] Backend server not accessible, will use localStorage')
        // Return a special marker to indicate network error
        throw new Error('NETWORK_ERROR')
      }
      // Re-throw other errors
      throw error
    }
  }

  // Items CRUD
  async getItems(): Promise<Item[]> {
    try {
      console.log('[DB] Fetching items from backend...')
      const response = await this.apiRequest<{ success: boolean; data: any[] }>('/items')
      console.log('[DB] Response from backend:', response)
      
      if (!response.success) throw new Error('Failed to fetch items')

      const items = response.data.map((item: any) => ({
        ...item,
        expiryDate: new Date(item.expiryDate),
        addedDate: new Date(item.addedDate),
      }))
      console.log('[DB] Items fetched successfully:', items.length)
      return items
    } catch (error) {
      // Check if it's a network error - fall back to localStorage
      const errorMessage = error instanceof Error ? error.message : String(error)
      if (errorMessage === 'NETWORK_ERROR') {
        console.log('[DB] Backend not accessible, falling back to localStorage')
        try {
          const stored = localStorage.getItem('items')
          if (stored) {
            const items = JSON.parse(stored)
            console.log('[DB] Items loaded from localStorage:', items.length)
            return items.map((item: any) => ({
              ...item,
              expiryDate: new Date(item.expiryDate),
              addedDate: new Date(item.addedDate),
            }))
          } else {
            console.log('[DB] No items in localStorage')
          }
        } catch (e) {
          console.warn('[DB] Error reading from localStorage:', e)
        }
        return []
      }
      
      console.warn('[DB] Error fetching from backend:', error)
      
      // For other errors, also try localStorage fallback
      try {
        const stored = localStorage.getItem('items')
        if (stored) {
          const items = JSON.parse(stored)
          console.log('[DB] Items loaded from localStorage:', items.length)
          return items.map((item: any) => ({
            ...item,
            expiryDate: new Date(item.expiryDate),
            addedDate: new Date(item.addedDate),
          }))
        }
      } catch (e) {
        console.warn('[DB] Error reading from localStorage:', e)
      }
      return []
    }
  }

  async addItem(item: Item): Promise<Item> {
    try {
      console.log('[DB] Adding item to backend:', item.name)
      const response = await this.apiRequest<{ success: boolean; data: any }>('/items', {
        method: 'POST',
        body: JSON.stringify({
          ...item,
          expiryDate: item.expiryDate.toISOString(),
          addedDate: item.addedDate.toISOString(),
        }),
      })
      console.log('[DB] Response from backend:', response)

      if (!response.success) throw new Error('Failed to add item')

      const newItem = {
        ...response.data,
        expiryDate: new Date(response.data.expiryDate),
        addedDate: new Date(response.data.addedDate),
      }
      console.log('[DB] Item added successfully:', newItem.id)
      return newItem
    } catch (error) {
      // Check if it's a network error
      const errorMessage = error instanceof Error ? error.message : String(error)
      if (errorMessage === 'NETWORK_ERROR') {
        console.log('[DB] Backend not accessible, saving to localStorage')
        // Fallback to localStorage if backend is not running
        try {
          const stored = localStorage.getItem('items')
          let items: Item[] = []
          if (stored) {
            items = JSON.parse(stored)
          }
          const newItem: Item = {
            ...item,
            id: item.id || Date.now().toString(),
            expiryDate: item.expiryDate instanceof Date ? item.expiryDate : new Date(item.expiryDate),
            addedDate: item.addedDate instanceof Date ? item.addedDate : new Date(item.addedDate),
          }
          items.push(newItem)
          localStorage.setItem('items', JSON.stringify(items))
          console.log('[DB] Item saved to localStorage:', newItem.id)
          return newItem
        } catch (e) {
          console.warn('[DB] Error saving to localStorage:', e)
          throw error
        }
      }
      
      console.warn('[DB] Error adding item to backend:', error)
      // Fallback to localStorage if backend is not running
      try {
        const stored = localStorage.getItem('items')
        let items: Item[] = []
        if (stored) {
          items = JSON.parse(stored)
        }
        const newItem: Item = {
          ...item,
          id: item.id || Date.now().toString(),
          expiryDate: item.expiryDate instanceof Date ? item.expiryDate : new Date(item.expiryDate),
          addedDate: item.addedDate instanceof Date ? item.addedDate : new Date(item.addedDate),
        }
        items.push(newItem)
        localStorage.setItem('items', JSON.stringify(items))
        console.log('[DB] Item saved to localStorage:', newItem.id)
        return newItem
      } catch (e) {
        console.warn('[DB] Error saving to localStorage:', e)
        throw error
      }
    }
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item | null> {
    try {
      // Create update data with ISO strings for the API
      const updateData: Record<string, any> = { ...updates }
      if (updates.expiryDate) {
        updateData.expiryDate = updates.expiryDate.toISOString()
      }
      if (updates.addedDate) {
        updateData.addedDate = updates.addedDate.toISOString()
      }

      const response = await this.apiRequest<{ success: boolean; data: any }>(`/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      })

      if (!response.success) throw new Error('Failed to update item')

      return {
        ...response.data,
        expiryDate: new Date(response.data.expiryDate),
        addedDate: new Date(response.data.addedDate),
      }
    } catch (error) {
      console.warn('Error updating item:', error)
      return null
    }
  }

  async deleteItem(id: string): Promise<boolean> {
    let backendSuccess = false
    try {
      const response = await this.apiRequest<{ success: boolean }>(`/items/${id}`, {
        method: 'DELETE',
      })
      backendSuccess = response.success
    } catch (error) {
      console.warn('Backend delete failed:', error)
    }
    // Always try localStorage fallback
    try {
      const stored = localStorage.getItem('items')
      if (stored) {
        const items = JSON.parse(stored).filter((item: Item) => item.id !== id)
        localStorage.setItem('items', JSON.stringify(items))
        console.log('[DB] Local item deleted:', id)
      }
    } catch (e) {
      console.warn('LocalStorage delete failed:', e)
    }
    return backendSuccess || true
  }

  async deleteMultipleItems(ids: string[]): Promise<number> {
    try {
      const response = await this.apiRequest<{ success: boolean; deletedCount: number }>('/items/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids }),
      })
      return response.success ? response.deletedCount : 0
    } catch (error) {
      console.warn('Error bulk deleting items:', error)
      return 0
    }
  }

  // Audit Logs
  async getAuditLogs(): Promise<AuditLog[]> {
    try {
      const response = await this.apiRequest<{ success: boolean; data: any[] }>('/audit-logs')
      if (!response.success) throw new Error('Failed to fetch audit logs')

      return response.data.map((log: any) => ({
        ...log,
        timestamp: new Date(log.timestamp),
      }))
    } catch (error) {
      console.warn('Error fetching audit logs:', error)
      return []
    }
  }

  async addAuditLog(logData: Omit<AuditLog, "id" | "userId" | "userName" | "timestamp">): Promise<AuditLog> {
    // This is now handled by the backend
    const currentUser = await this.getCurrentUser()
    return {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      timestamp: new Date(),
      ...logData,
    }
  }

  // Email Alerts
  async getEmailAlerts(): Promise<EmailAlert[]> {
    try {
      const response = await this.apiRequest<{ success: boolean; data: any[] }>('/email-alerts')
      if (!response.success) throw new Error('Failed to fetch email alerts')

      return response.data.map((alert: any) => ({
        ...alert,
        sentAt: new Date(alert.sentAt),
      }))
    } catch (error) {
      console.warn('Error fetching email alerts:', error)
      return []
    }
  }

  async addEmailAlert(alert: EmailAlert): Promise<EmailAlert> {
    // This is now handled by the backend
    return alert
  }

  // Email Configuration
  async getEmailConfig(): Promise<EmailConfig> {
    try {
      const response = await this.apiRequest<{ success: boolean; data: any }>('/email-config')
      if (!response.success) throw new Error('Failed to fetch email config')
      return response.data
    } catch (error) {
      console.warn('Error fetching email config:', error)
      return {
        smtpServer: "smtp.gmail.com",
        smtpPort: 587,
        email: "",
        password: "",
        enabled: false,
      }
    }
  }

  async saveEmailConfig(config: EmailConfig): Promise<void> {
    try {
      await this.apiRequest('/email-config', {
        method: 'PUT',
        body: JSON.stringify(config),
      })
    } catch (error) {
      console.warn('Error saving email config:', error)
      throw error
    }
  }

  // Notification Settings
  async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const response = await this.apiRequest<{ success: boolean; data: any }>('/notification-settings')
      if (!response.success) throw new Error('Failed to fetch notification settings')
      return response.data
    } catch (error) {
      console.warn('Error fetching notification settings:', error)
      return {
        emailEnabled: true,
        emailRecipients: [],
        alertThresholds: {
          critical: 3,
          warning: 7,
          info: 14,
        },
        dailyReportEnabled: true,
        weeklyReportEnabled: true,
      }
    }
  }

  async saveNotificationSettings(settings: NotificationSettings): Promise<void> {
    try {
      await this.apiRequest('/notification-settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      })
    } catch (error) {
      console.warn('Error saving notification settings:', error)
      throw error
    }
  }

  // User Management
  async getCurrentUser(): Promise<User> {
    // Simulate current user - in production, this would come from auth
    return {
      id: "user-1",
      name: "Admin User",
      email: "admin@expiry-alert.com",
      role: "admin",
      createdAt: new Date(),
    }
  }

  async getUsers(): Promise<User[]> {
    try {
      const response = await this.apiRequest<{ success: boolean; data: any[] }>('/users')
      if (!response.success) throw new Error('Failed to fetch users')

      return response.data.map((user: any) => ({
        ...user,
        createdAt: new Date(user.createdAt),
      }))
    } catch (error) {
      console.warn('Error fetching users:', error)
      return []
    }
  }

  // Initialize with sample data if empty
  async initializeSampleData(items: Item[]): Promise<void> {
    // This is now handled by the backend
    console.log('Sample data initialization is handled by the backend')
  }
}

export const db = new DatabaseService()
