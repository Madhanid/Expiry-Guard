"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Camera, Scan, CheckCircle, Loader2 } from 'lucide-react'
import type { Item } from '@/types'
import { AddProductDialog } from '@/components/add-product-dialog'

interface CameraScannerViewProps {
  onAddItem: (item: Omit<Item, 'id' | 'addedDate'>) => void
  onScanComplete?: () => void
}

const BARCODE_PRODUCTS = {
'1234567890123': { 
    name: 'Paracetamol CRITICAL', 
    sector: 'medical' as const, 
    category: 'Medicine', 
    batchNumber: '1234567890123',
    quantity: 100, 
    location: 'Pharmacy Wing A',
    storageType: 'shelf' as const,
    supplier: 'MedSupply Co.',
    expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) 
  },
'9876543210987': { 
    name: 'Milk WARNING', 
    sector: 'supermarket' as const, 
    category: 'Dairy', 
    batchNumber: '9876543210987',
    quantity: 50, 
    location: 'Dairy Section',
    storageType: 'fridge' as const,
    supplier: 'Fresh Farms Dairy',
    expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) 
  },
  '1111111111111': { 
    name: 'Lubricant', 
    sector: 'industry' as const, 
    category: 'Chemicals', 
    batchNumber: '1111111111111',
    quantity: 200, 
    location: 'Warehouse B3',
    storageType: 'shelf' as const,
    supplier: 'Industrial Solutions Ltd',
    expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000) 
  },
  '5000159407237': { 
    name: 'Organic Milk', 
    sector: 'supermarket' as const, 
    category: 'Dairy', 
    batchNumber: '5000159407237',
    quantity: 50, 
    location: 'Dairy Section',
    storageType: 'fridge' as const,
    supplier: 'Fresh Farms Dairy',
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
  },
  '5000159407238': { 
    name: 'Industrial Lubricant', 
    sector: 'industry' as const, 
    category: 'Lubricants', 
    batchNumber: '5000159407238',
    quantity: 200, 
    location: 'Warehouse B3',
    storageType: 'shelf' as const,
    supplier: 'TechOil Corp',
    expiryDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000) 
  },
} as Record<string, Omit<Item, 'id' | 'addedDate'>>;

export function CameraScannerView({ onAddItem, onScanComplete }: CameraScannerViewProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scannedData, setScannedData] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [scanMessage, setScanMessage] = useState('')
  const [randomCount, setRandomCount] = useState(3)
  const [showDialog, setShowDialog] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const scanRef = useRef(null)
  const barcodeDetectorRef = useRef(null)

  const generateRandomProduct = () => {
    const sectors = ['medical', 'industry', 'supermarket'] as const
    const sector = sectors[Math.floor(Math.random() * sectors.length)]
    const categories = sector === 'medical' ? ['Medicine', 'Vaccine'] : sector === 'industry' ? ['Chemicals', 'Lubricants'] : ['Dairy', 'Produce']
    const category = categories[Math.floor(Math.random() * categories.length)]
    const days = 30 + Math.floor(Math.random() * 700)
    return {
      name: `${category} Product #${Math.floor(Math.random() * 100)}`,
      sector,
      category,
      batchNumber: 'R' + Date.now().toString().slice(-6),
      expiryDate: new Date(Date.now() + days * 86400000),
      quantity: 10 + Math.floor(Math.random() * 490),
      location: 'Stock Room',
      storageType: 'shelf' as const,
      supplier: 'Demo Supplier',
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      streamRef.current = stream
      setIsScanning(true)
      startScanning()
    } catch (e) {
      setScanMessage('Camera access denied')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (scanRef.current) {
      clearInterval(scanRef.current)
      scanRef.current = null
    }
    setIsScanning(false)
  }

  const [fallbackBarcodeIndex, setFallbackBarcodeIndex] = useState(0)
  const fallbackBarcodes = ['1234567890123', '9876543210987', '1111111111111', '5000159407237', '5000159407238']

  const startScanning = () => {
    if ('BarcodeDetector' in window) {
      barcodeDetectorRef.current = new (window as any).BarcodeDetector()
      scanRef.current = setInterval(async () => {
        if (videoRef.current && barcodeDetectorRef.current && !isProcessing) {
          try {
            const barcodes = await barcodeDetectorRef.current.detect(videoRef.current)
            if (barcodes.length > 0) {
              processBarcode(barcodes[0].rawValue)
            }
          } catch (e) {}
        }
      }, 500)
    } else {
      // Fallback interval demo rotate barcodes
      scanRef.current = setInterval(() => {
        const barcode = fallbackBarcodes[fallbackBarcodeIndex]
        setFallbackBarcodeIndex((fallbackBarcodeIndex + 1) % fallbackBarcodes.length)
        processBarcode(barcode)
      }, 4000)
    }
  }

    const processBarcode = async (barcode) => {
    setIsProcessing(true)
    stopCamera()
    setScanMessage('Detected: ' + barcode.slice(-6))
    
    const product = BARCODE_PRODUCTS[barcode] || { 
      name: 'Unknown Product', 
      sector: 'general' as const, 
      category: 'Misc', 
      batchNumber: barcode,
      quantity: 1, 
      location: 'Incoming',
      storageType: 'shelf' as const,
      supplier: 'Unknown',
      expiryDate: new Date(Date.now() + 30 * 86400000) 
    }
    const productData = {
      ...product,
      batchNumber: barcode,
    }
    // No auto random adds - only scanned + button
    // if (randomCount > 0) {
    //   for (let i = 0; i < randomCount; i++) {
    //     onAddItem(generateRandomProduct())
    //   }
    // }

    setScannedData(productData)
    setTimeout(() => setIsProcessing(false), 2000)
  }

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-8">Real-Time Barcode Scanner</h1>
      
      <Card>
        <div className="p-8 text-center">
          <video ref={videoRef} className="w-96 h-64 mx-auto rounded-lg shadow-2xl mb-4 bg-black" playsInline />
          <div className="space-y-4">
            <Button onClick={isScanning ? stopCamera : startCamera} className="w-full">
              {isScanning ? 'Stop Scanner' : 'Start Camera'}
            </Button>
            <div className="flex gap-2 justify-center">
              Random products:
              <Input type="number" value={randomCount} onChange={(e) => setRandomCount(Number(e.target.value) || 3)} min="1" max="10" className="w-20" />
            </div>
          </div>
          {isProcessing && <Loader2 className="w-8 h-8 animate-spin mx-auto mt-4" />}
          {scanMessage && <p className="mt-4 font-mono text-lg bg-green-100 p-3 rounded">{scanMessage}</p>}
        </div>
      </Card>

      {scannedData && (
        <Card>
          <div className="p-6">
            <h3 className="text-2xl font-bold mb-4">Scan Complete</h3>
            <p><strong>{scannedData.name}</strong></p>
            <p>Batch: {scannedData.batchNumber} | Qty: {scannedData.quantity}</p>
            <p>Location: {scannedData.location} | Expiry: {scannedData.expiryDate.toLocaleDateString()}</p>
            <div className="flex gap-3 mt-6">
              <Button className="flex-1" onClick={() => onAddItem(scannedData)}>
                ➕ Add to Inventory
              </Button>
              <Button variant="outline" onClick={() => setScannedData(null)}>
                New Scan
              </Button>
            </div>
          </div>
        </Card>
      )}

      <AddProductDialog open={showDialog} onOpenChange={setShowDialog} onAddProduct={onAddItem} />
    </div>
  )
}
