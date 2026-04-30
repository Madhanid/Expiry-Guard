import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const toNumber = body.toNumber || '+916369031213'
    
    const response = await fetch(`${API_BASE_URL}/sms/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toNumber }),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error testing SMS:', error)
    return NextResponse.json({ success: false, error: 'Backend server not available' }, { status: 500 })
  }
}

