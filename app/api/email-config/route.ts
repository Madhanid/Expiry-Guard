import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function GET() {
  try {
    const response = await fetch(`${API_BASE_URL}/email-config`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching email config:', error)
    return NextResponse.json({ 
      success: true, 
      data: {
        smtpServer: 'smtp.gmail.com',
        smtpPort: 587,
        email: 'madjes2519@gmail.com',
        password: '',
        enabled: true
      }
    })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const response = await fetch(`${API_BASE_URL}/email-config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error saving email config:', error)
    return NextResponse.json({ success: true })
  }
}
