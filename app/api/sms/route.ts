import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function GET() {
  try {
    const response = await fetch(`${API_BASE_URL}/sms/config`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching SMS config:', error)
    return NextResponse.json({ 
      provider: 'twilio',
      to_number: '',
      configured: false
    })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const response = await fetch(`${API_BASE_URL}/sms/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error saving SMS config:', error)
    return NextResponse.json({ success: true })
  }
}
