"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Download, Plus, Grid, List } from "lucide-react"
import type { Item } from "@/types"
import { AddProductDialog } from "@/components/add-product-dialog"
import { exportToCSV } from "@/lib/export-utils"
import { format, differenceInDays } from "date-fns"

interface ProductsViewProps {
  items: Item[]
  onAddItem: (item: Omit<Item, "id" | "addedDate">) => void
  onUpdateItem: (id: string, updates: Partial<Item>) => void
  onDeleteItem: (id: string) => void
}

export function ProductsView({ items, onAddItem, onUpdateItem, onDeleteItem }: ProductsViewProps) {
const [searchTerm, setSearchTerm] = useState("")
  const [openDialog, setOpenDialog] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [isEditing, setIsEditing] = useState(false)
const [viewMode, setViewMode] = useState<"table" | "grid">("table")
  const [sortByExpiry, setSortByExpiry] = useState(true)

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const sortedItems = sortByExpiry 
    ? [...filteredItems].sort((a, b) => 
        differenceInDays(new Date(a.expiryDate), new Date()) - 
        differenceInDays(new Date(b.expiryDate), new Date())
      )
    : filteredItems

  const getExpiryStatus = (expiryDate: Date) => {
    const daysUntilExpiry = differenceInDays(new Date(expiryDate), new Date())
    if (daysUntilExpiry < 0) return { label: "Expired", variant: "destructive" as const }
    if (daysUntilExpiry <= 7) return { label: "Critical", variant: "destructive" as const }
    if (daysUntilExpiry <= 30) return { label: "Warning", variant: "default" as const }
    return { label: "Good", variant: "secondary" as const }
  }

  const handleExport = () => {
    exportToCSV(sortedItems, "smart-expiry-products")
  }

const handleDelete = async (id: string) => {
    if (confirm("Delete this item? This cannot be undone.")) {
      try {
        await onDeleteItem(id)
        console.log('Item deleted:', id)
      } catch (error) {
        console.error('Delete failed:', error)
        alert('Delete failed. Please try again.')
      }
    }
  }

  const handleSave = async (itemData: Omit<Item, "id" | "addedDate">) => {
    try {
      if (isEditing && editingItem) {
        await onUpdateItem(editingItem.id, { ...itemData, id: editingItem.id })
        console.log('Item updated:', editingItem.id)
      } else {
        await onAddItem(itemData)
        console.log('Item added')
      }
    } catch (error) {
      console.error('Save failed:', error)
      alert('Save failed. Please try again.')
    } finally {
      setEditingItem(null)
      setIsEditing(false)
      setOpenDialog(false)
    }
  }

  const handleEdit = (item: Item) => {
    setEditingItem(item)
    setIsEditing(true)
    setOpenDialog(true)
  }

  if (sortedItems.length === 0) {
    return (
      <Card className="border-rose-100">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-gray-800">No Products Found</CardTitle>
          <CardDescription>Start by adding your first product</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Button onClick={() => setOpenDialog(true)} className="bg-gradient-to-r from-rose-500 to-pink-500">
            <Plus className="mr-2 h-4 w-4" /> Add First Product
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Products Inventory</h2>
          <Badge variant="secondary" className="text-sm">
            {sortedItems.length} items
          </Badge>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={() => setOpenDialog(true)} className="bg-gradient-to-r from-rose-500 to-pink-500">
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search products by name, category or supplier..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white border-rose-200"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={sortByExpiry ? "default" : "outline"}
            size="sm"
            onClick={() => setSortByExpiry(!sortByExpiry)}
          >
            Sort by Expiry {sortByExpiry ? "✓" : ""}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === "table" ? "grid" : "table")}
          >
            {viewMode === "table" ? <Grid className="h-4 w-4" /> : <List className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === "table" ? (
        <Card className="border-rose-100 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b-rose-100">
                <TableHead className="font-semibold text-gray-700">Product</TableHead>
                <TableHead className="font-semibold text-gray-700 hidden md:table-cell">Category</TableHead>
                <TableHead className="font-semibold text-gray-700">Qty</TableHead>
                <TableHead className="font-semibold text-gray-700">Expires</TableHead>
                <TableHead className="font-semibold text-gray-700">Status</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedItems.map((item) => {
                const status = getExpiryStatus(item.expiryDate)
                return (
                  <TableRow key={item.id} className="border-b border-rose-50 hover:bg-rose-50/50">
                    <TableCell className="font-medium text-gray-900">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image || "/placeholder.jpg"}
                          alt={item.name}
                          className="w-10 h-10 rounded-md object-cover border"
                        />
                        <div>
                          <p>{item.name}</p>
                          <p className="text-sm text-gray-500">{item.batchNumber}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-gray-600">{item.category}</TableCell>
                    <TableCell className="font-mono text-lg">{item.quantity}</TableCell>
                    <TableCell className="text-gray-600">
                      {format(new Date(item.expiryDate), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedItems.map((item) => {
            const status = getExpiryStatus(item.expiryDate)
            return (
              <Card key={item.id} className="border-rose-100 group hover:shadow-xl transition-all overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-gray-50 to-rose-50">
                  <img
                    src={item.image || "/placeholder.jpg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <Badge className="absolute top-3 right-3">{status.label}</Badge>
                </div>
                <CardContent className="p-6">
                  <div className="mb-2">
                    <h3 className="font-semibold text-lg text-gray-900 leading-tight">{item.name}</h3>
                    <p className="text-sm text-gray-600">{item.category} • {item.supplier}</p>
                  </div>
                  <div className="space-y-1 text-sm mb-4">
                    <div><span className="font-medium">Quantity:</span> {item.quantity}</div>
                    <div><span className="font-medium">Expires:</span> {format(new Date(item.expiryDate), "MMM dd")}</div>
                    <div><span className="font-medium">Location:</span> {item.location}</div>
                  </div>
                  <div className="flex gap-2">
          <Button size="sm" className="flex-1" variant="outline" onClick={() => handleEdit(item)}>
                        Edit
                      </Button>
                    <Button size="sm" className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white" onClick={() => handleDelete(item.id)}>
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add Product Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>Enter product details to {isEditing ? "edit" : "add"} inventory item</DialogDescription>
          </DialogHeader>
          <AddProductDialog
            open={openDialog}
            onOpenChange={setOpenDialog}
            onAddProduct={handleSave}
            initialData={editingItem ? { ...editingItem, expiryDate: editingItem.expiryDate.toISOString().split('T')[0] } : undefined}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
