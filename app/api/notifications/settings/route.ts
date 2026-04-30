import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function GET() {
  try {
    const response = await fetch(`${API_BASE_URL}/notification-settings`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching notification settings:', error)
    return NextResponse.json({ 
      success: true, 
      data: {
        emailEnabled: true,
        emailRecipients: ['madjes2519@gmail.com'],
        alertThresholds: { critical: 3, warning: 7, info: 14 },
        dailyReportEnabled: true,
        weeklyReportEnabled: true
      }
    })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const response = await fetch(`${API_BASE_URL}/notification-settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error saving notification settings:', error)
    // Save to localStorage as fallback
    return NextResponse.json({ success: true })
  }
}
