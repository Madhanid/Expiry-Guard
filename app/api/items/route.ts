import { NextResponse } from 'next/server'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function GET() {
  try {
    const response = await fetch(`${API_BASE_URL}/items`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching items:', error)
    return NextResponse.json({ success: false, data: [], error: 'Backend not available' })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const response = await fetch(`${API_BASE_URL}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error adding item:', error)
    return NextResponse.json({ success: false, error: 'Backend not available' }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await request.json()
    const response = await fetch(`${API_BASE_URL}/items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error updating item:', error)
    return NextResponse.json({ success: false, error: 'Backend not available' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const response = await fetch(`${API_BASE_URL}/items/${id}`, {
      method: 'DELETE',
    })
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error deleting item:', error)
    return NextResponse.json({ success: false, error: 'Backend not available' }, { status: 500 })
  }
}
