import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(request: Request) {
  try {
    // Forward the request to the Flask backend
    const response = await fetch(`${API_BASE_URL}/trigger-alerts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error triggering alerts:', error)
    return NextResponse.json({ success: false, error: 'Backend server not available' }, { status: 500 })
  }
}

