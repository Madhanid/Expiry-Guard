"use client"

import { useEffect, useRef, useState, useCallback } from 'react';
import { Card, Button, Input } from "@/components/ui";
import { Camera, Check } from "lucide-react";
import type { Item } from "@/types";

const BARCODE_PRODUCTS = {
  "5000159407236": { name: "Paracetamol", quantity: 100, expiryDate: new Date("2026-06-15") },
  // ... add more
};

export function BarcodeScanner({ onAdd }: { onAdd: (item: Item) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const startScan = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsScanning(true);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (isScanning && videoRef.current) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const interval = setInterval(async () => {
        canvas.width = videoRef.current!.videoWidth;
        canvas.height = videoRef.current!.videoHeight;
        ctx.drawImage(videoRef.current!, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        // Simple edge detection or send to worker
        const barcode = await decodeImage(canvas); // Implement decodeImage
        if (barcode) {
          setResult(barcode);
          const product = BARCODE_PRODUCTS[barcode as keyof typeof BARCODE_PRODUCTS];
          if (product) onAdd(product as Item);
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  return (
    <Card>
      <video ref={videoRef} autoPlay playsInline />
      <Button onClick={startScan}>Start</Button>
      {result && <div>Found: {result}</div>}
    </Card>
  );
}

