"use client"

import { useState } from "react"
import type { Item, AuditLog, EmailConfig, NotificationSettings, BackendResponse } from "@/types"

export function useBackend() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleResponse = async <T,>(response: Response): Promise<T> => {
    const data: BackendResponse<T> = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Request failed")
    }
    return data.data as T
  }

  const fetchItems = async (): Promise<Item[]> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/items")
      return await handleResponse<Item[]>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch items")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const createItem = async (item: Omit<Item, "id" | "addedDate">): Promise<Item> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      })
      return await handleResponse<Item>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updateItem = async (id: string, updates: Partial<Item>): Promise<Item> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      })
      return await handleResponse<Item>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update item")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const deleteItem = async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/items?id=${id}`, {
        method: "DELETE",
      })
      await handleResponse(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const deleteMultipleItems = async (ids: string[]): Promise<number> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/items?ids=${ids.join(",")}`, {
        method: "DELETE",
      })
      const result = await handleResponse<{ count: number }>(response)
      return result.count
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete items")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const sendEmailAlert = async (itemId: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/alerts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      })
      const result = await handleResponse<{ success: boolean }>(response)
      return result.success
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email alert")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const sendBatchAlerts = async (): Promise<number> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/alerts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "batch" }),
      })
      const result = await handleResponse<{ count: number }>(response)
      return result.count
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send batch alerts")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const sendDailyReport = async (): Promise<boolean> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/alerts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "daily-report" }),
      })
      const result = await handleResponse<{ success: boolean }>(response)
      return result.success
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send daily report")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const fetchAuditLogs = async (): Promise<AuditLog[]> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/audit-logs")
      return await handleResponse<AuditLog[]>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch audit logs")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const fetchEmailConfig = async (): Promise<EmailConfig> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/email-config")
      return await handleResponse<EmailConfig>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch email config")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const saveEmailConfig = async (config: EmailConfig): Promise<EmailConfig> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/email-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      })
      return await handleResponse<EmailConfig>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save email config")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const fetchNotificationSettings = async (): Promise<NotificationSettings> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/notifications/settings")
      return await handleResponse<NotificationSettings>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch notification settings")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const saveNotificationSettings = async (settings: NotificationSettings): Promise<NotificationSettings> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/notifications/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      return await handleResponse<NotificationSettings>(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save notification settings")
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
    deleteMultipleItems,
    sendEmailAlert,
    sendBatchAlerts,
    sendDailyReport,
    fetchAuditLogs,
    fetchEmailConfig,
    saveEmailConfig,
    fetchNotificationSettings,
    saveNotificationSettings,
  }
}
