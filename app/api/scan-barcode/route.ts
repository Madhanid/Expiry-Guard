import { NextRequest, NextResponse } from 'next/server'

// Product lookup database (same as backend)
const BARCODE_DATABASE: Record<string, any> = {
  "5000159407236": {
    name: "Paracetamol 500mg",
    sector: "medical",
    category: "Medicine",
    batchNumber: "MED-2025-789",
    expiryDate: "2026-06-15",
    quantity: 100,
    location: "Pharmacy Wing A",
    storageType: "shelf",
    supplier: "MedSupply Co.",
  },
  "5000159407237": {
    name: "Organic Milk 2%",
    sector: "supermarket",
    category: "Dairy",
    batchNumber: "SUP-2025-456",
    expiryDate: "2025-12-25",
    quantity: 50,
    location: "Dairy Section",
    storageType: "fridge",
    supplier: "Fresh Farms Dairy",
  },
  "5000159407238": {
    name: "Industrial Lubricant HD",
    sector: "industry",
    category: "Lubricants",
    batchNumber: "IND-2025-123",
    expiryDate: "2026-12-31",
    quantity: 200,
    location: "Warehouse B3",
    storageType: "shelf",
    supplier: "TechOil Corp",
  },
  "5000159407239": {
    name: "Insulin Vials",
    sector: "medical",
    category: "Medicine",
    batchNumber: "MED-2025-101",
    expiryDate: "2025-08-30",
    quantity: 50,
    location: "Pharmacy Cold Storage",
    storageType: "fridge",
    supplier: "PharmaCorp",
  },
  "5000159407240": {
    name: "Motor Oil 5W-30",
    sector: "industry",
    category: "Lubricants",
    batchNumber: "IND-2025-200",
    expiryDate: "2027-03-15",
    quantity: 300,
    location: "Auto Parts Section",
    storageType: "shelf",
    supplier: "LubeMax Corp",
  },
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { barcode } = body

    if (!barcode) {
      return NextResponse.json(
        { success: false, error: 'Barcode is required' },
        { status: 400 }
      )
    }

    console.log('[SCAN] Received barcode:', barcode)

    // Check if product exists in database
    const product = BARCODE_DATABASE[barcode]

    if (product) {
      console.log('[SCAN] Product found:', product.name)
      return NextResponse.json({
        success: true,
        message: 'Barcode Detected Successfully! Product found.',
        product: product,
        is_new: true
      })
    } else {
      // Unknown barcode - return placeholder data
      console.log('[SCAN] Unknown barcode:', barcode)
      return NextResponse.json({
        success: true,
        message: 'Barcode detected. Unknown product - please enter details.',
        product: {
          name: "Unknown Product",
          sector: "general",
          category: "Uncategorized",
          batchNumber: barcode,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          quantity: 1,
          location: "",
          storageType: "shelf",
          supplier: "",
        },
        is_new: true,
        is_unknown: true
      })
    }
  } catch (error) {
    console.error('[SCAN] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
