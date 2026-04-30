import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Forward the request to the Flask backend
    const response = await fetch(`${API_BASE_URL}/email-alerts/send-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()
    
    if (data.success) {
      return NextResponse.json({ success: true, sentCount: data.sentCount, message: 'Batch email alerts sent successfully' })
    } else {
      return NextResponse.json({ success: false, error: data.error || 'Failed to send batch email' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error sending batch email alert:', error)
    return NextResponse.json({ success: false, error: 'Backend server not available' }, { status: 500 })
  }
}

