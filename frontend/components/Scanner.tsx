'use client'
import { useEffect, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { X } from 'lucide-react'

export default function Scanner({ onScan, onClose }: { onScan: (data: string) => void, onClose: () => void }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    )

    scanner.render(
      (decodedText) => {
        onScan(decodedText)
        scanner.clear()
      },
      (error) => {
        // console.warn(error)
      }
    )

    return () => {
      scanner.clear().catch(e => console.error("Error clearing scanner", e))
    }
  }, [onScan])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="relative w-full max-w-md bg-slate-900 rounded-2xl p-6 border border-rose-300/30 overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-white hover:text-rose-300">
          <X size={24} />
        </button>
        <h2 className="text-xl font-bold mb-4 text-rose-300">Scan Product QR</h2>
        <div id="reader" className="overflow-hidden rounded-lg"></div>
        <p className="mt-4 text-sm text-slate-400 text-center">Position the barcode or QR code within the frame</p>
      </div>
    </div>
  )
}
