import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Forward the request to the Flask backend with the email config
    const response = await fetch(`${API_BASE_URL}/email-config/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        smtpServer: body.smtpServer || "smtp.gmail.com",
        smtpPort: body.smtpPort || 587,
        email: body.email || "madjes2519@gmail.com",
        password: body.password || "ahon yrkv ujob udtz",
      }),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error testing email:', error)
    return NextResponse.json({ success: false, error: 'Backend server not available' }, { status: 500 })
  }
}
