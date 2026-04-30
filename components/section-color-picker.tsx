"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Palette } from "lucide-react"

interface SectionColorPickerProps {
  onColorChange: (colors: {
    primary: string
    secondary: string
    accent: string
    background: string
  }) => void
}

export function SectionColorPicker({ onColorChange }: SectionColorPickerProps) {
  const [colors, setColors] = useState({
    primary: "#fda4af",
    secondary: "#f9a8d4",
    accent: "#f472b6",
    background: "#ffffff",
  })

  useEffect(() => {
    const savedColors = localStorage.getItem("section_colors")
    if (savedColors) {
      setColors(JSON.parse(savedColors))
    }
  }, [])

  const handleColorChange = (key: keyof typeof colors, value: string) => {
    const newColors = { ...colors, [key]: value }
    setColors(newColors)
    localStorage.setItem("section_colors", JSON.stringify(newColors))
    onColorChange(newColors)
  }

  const presets = [
    {
      name: "Pale Rose",
      colors: { primary: "#fda4af", secondary: "#f9a8d4", accent: "#f472b6", background: "#ffffff" },
    },
    {
      name: "Ocean Blue",
      colors: { primary: "#60a5fa", secondary: "#93c5fd", accent: "#3b82f6", background: "#f0f9ff" },
    },
    {
      name: "Forest Green",
      colors: { primary: "#4ade80", secondary: "#86efac", accent: "#22c55e", background: "#f0fdf4" },
    },
    {
      name: "Sunset Orange",
      colors: { primary: "#fb923c", secondary: "#fdba74", accent: "#f97316", background: "#fff7ed" },
    },
    {
      name: "Purple Dream",
      colors: { primary: "#a78bfa", secondary: "#c4b5fd", accent: "#8b5cf6", background: "#faf5ff" },
    },
  ]

  return (
    <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
      <div className="flex items-center gap-2 mb-4">
        <Palette className="w-5 h-5 text-rose-500" />
        <h3 className="text-lg font-semibold text-gray-900">Section Colors</h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-gray-700">Primary Color</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.primary}
                onChange={(e) => handleColorChange("primary", e.target.value)}
                className="w-12 h-10 rounded border border-rose-200 cursor-pointer"
              />
              <input
                type="text"
                value={colors.primary}
                onChange={(e) => handleColorChange("primary", e.target.value)}
                className="flex-1 px-3 py-2 border border-rose-200 rounded text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Secondary Color</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.secondary}
                onChange={(e) => handleColorChange("secondary", e.target.value)}
                className="w-12 h-10 rounded border border-rose-200 cursor-pointer"
              />
              <input
                type="text"
                value={colors.secondary}
                onChange={(e) => handleColorChange("secondary", e.target.value)}
                className="flex-1 px-3 py-2 border border-rose-200 rounded text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Accent Color</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.accent}
                onChange={(e) => handleColorChange("accent", e.target.value)}
                className="w-12 h-10 rounded border border-rose-200 cursor-pointer"
              />
              <input
                type="text"
                value={colors.accent}
                onChange={(e) => handleColorChange("accent", e.target.value)}
                className="flex-1 px-3 py-2 border border-rose-200 rounded text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Background Color</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={colors.background}
                onChange={(e) => handleColorChange("background", e.target.value)}
                className="w-12 h-10 rounded border border-rose-200 cursor-pointer"
              />
              <input
                type="text"
                value={colors.background}
                onChange={(e) => handleColorChange("background", e.target.value)}
                className="flex-1 px-3 py-2 border border-rose-200 rounded text-sm"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-rose-200">
          <Label className="text-gray-700 mb-3 block">Color Presets</Label>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.name}
                variant="outline"
                onClick={() => {
                  setColors(preset.colors)
                  localStorage.setItem("section_colors", JSON.stringify(preset.colors))
                  onColorChange(preset.colors)
                }}
                className="justify-start gap-2 border-rose-200 hover:bg-rose-50"
              >
                <div className="flex gap-1">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.colors.primary }} />
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.colors.secondary }} />
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.colors.accent }} />
                </div>
                <span className="text-sm">{preset.name}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
