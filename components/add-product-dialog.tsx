"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, X } from "lucide-react"
import type { Item, Sector, StorageType } from "@/types"

interface AddProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddProduct: (item: Omit<Item, "id" | "addedDate">) => void
  initialData?: Partial<Omit<Item, "id" | "addedDate">>
}

export function AddProductDialog({ open, onOpenChange, onAddProduct, initialData }: AddProductDialogProps) {
  const categories = {
    medical: ["Medicine", "Vaccine", "Surgical Supplies", "Medical Equipment", "Lab Reagents"],
    industry: ["Industrial", "Chemicals", "Lubricants", "Raw Materials", "Safety Equipment"],
    supermarket: ["Food", "Dairy", "Beverages", "Frozen Foods", "Bakery", "Produce"],
  }

  const locations = [
    "Pharmacy Wing A",
    "Warehouse B3",
    "Dairy Section",
    "Cold Storage Unit 1",
    "Cold Storage Unit 2",
    "Supply Room 1",
    "Supply Room 2",
    "Produce Section",
    "Main Storage",
    "Freezer Zone A",
    "Freezer Zone B",
  ]

  const suppliers = [
    "MedSupply Co.",
    "Industrial Solutions Ltd",
    "Fresh Farms Dairy",
    "PharmaCare Inc",
    "TechOil Corp",
    "Berry Best Farms",
    "Global Pharma",
    "Food Distributors Inc",
    "Chemical Supply Co",
  ]

  const [formData, setFormData] = useState({
    name: "",
    sector: "medical" as Sector,
    category: "",
    quantity: 0,
    batchNumber: "",
    location: "",
    storageType: "shelf" as StorageType,
    supplier: "",
    expiryDate: "",
    image: "",
  })

  const [imagePreview, setImagePreview] = useState<string>("")

  useEffect(() => {
    if (initialData && open) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        expiryDate: initialData.expiryDate
          ? initialData.expiryDate instanceof Date
            ? initialData.expiryDate.toISOString().split("T")[0]
            : initialData.expiryDate
          : "",
        image: initialData.image || "",
      }))
      setImagePreview(initialData.image || "")
    }
  }, [initialData, open])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        setFormData({ ...formData, image: base64String })
        setImagePreview(base64String)
        console.log("[v0] Image uploaded and converted to base64")
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setFormData({ ...formData, image: "" })
    setImagePreview("")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Submitting product with image:", { ...formData, imageLength: formData.image?.length })
    onAddProduct({
      ...formData,
      expiryDate: new Date(formData.expiryDate),
    })
    onOpenChange(false)
    setFormData({
      name: "",
      sector: "medical",
      category: "",
      quantity: 0,
      batchNumber: "",
      location: "",
      storageType: "shelf",
      supplier: "",
      expiryDate: "",
      image: "",
    })
    setImagePreview("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-rose-300 text-gray-900 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gray-900">Add New Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-gray-700">Product Image</Label>
            {imagePreview ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border-2 border-rose-200">
                <img
                  src={imagePreview || "/placeholder.svg"}
                  alt="Product preview"
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-rose-200 rounded-lg p-8 text-center hover:border-rose-400 transition-colors">
                <Upload className="w-12 h-12 text-rose-300 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">Click to upload product image</p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="bg-white border-rose-200 cursor-pointer"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Product Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white border-rose-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger className="bg-white border-rose-200">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {categories[formData.sector].map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Sector</Label>
              <Select
                value={formData.sector}
                onValueChange={(value) => setFormData({ ...formData, sector: value as Sector, category: "" })}
              >
                <SelectTrigger className="bg-white border-rose-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="medical">Medical</SelectItem>
                  <SelectItem value="industry">Industry</SelectItem>
                  <SelectItem value="supermarket">Supermarket</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Storage Type</Label>
              <Select
                value={formData.storageType}
                onValueChange={(value) => setFormData({ ...formData, storageType: value as StorageType })}
              >
                <SelectTrigger className="bg-white border-rose-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="fridge">Fridge</SelectItem>
                  <SelectItem value="shelf">Shelf</SelectItem>
                  <SelectItem value="freezer">Freezer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Quantity</Label>
              <Input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: Number.parseInt(e.target.value) })}
                className="bg-white border-rose-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Expiry Date</Label>
              <Input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="bg-white border-rose-200"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700">Batch Number</Label>
              <Input
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="bg-white border-rose-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Location</Label>
              <Select
                value={formData.location}
                onValueChange={(value) => setFormData({ ...formData, location: value })}
              >
                <SelectTrigger className="bg-white border-rose-200">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {locations.map((loc) => (
                    <SelectItem key={loc} value={loc}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700">Supplier</Label>
            <Select value={formData.supplier} onValueChange={(value) => setFormData({ ...formData, supplier: value })}>
              <SelectTrigger className="bg-white border-rose-200">
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {suppliers.map((sup) => (
                  <SelectItem key={sup} value={sup}>
                    {sup}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white"
            >
              Add Product
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-rose-200 hover:bg-rose-50"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
