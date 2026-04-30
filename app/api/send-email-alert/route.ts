import { NextRequest, NextResponse } from 'next/server'

// Forward request to Flask backend
const FLASK_API_URL = 'http://localhost:5000'

export async function POST(request: NextRequest) {
  try {
    // Forward the request to Flask backend
    const response = await fetch(`${FLASK_API_URL}/api/send-email-alert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(await request.json()),
    })

    const data = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error('Error calling Flask backend:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to connect to backend. Please ensure Flask is running on port 5000.' },
      { status: 500 }
    )
  }
}
