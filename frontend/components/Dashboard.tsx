'use client'
import { useState, useEffect } from 'react'
import { getProducts, getInsights, deleteProduct, addProduct } from '@/lib/api'
import { Trash2, AlertTriangle, Package, Calendar, Camera, Plus, BarChart3 } from 'lucide-react'
import Scanner from './Scanner'
import { motion, AnimatePresence } from 'framer-motion'

export default function Dashboard() {
  const [products, setProducts] = useState<any[]>([])
  const [insights, setInsights] = useState<any>({ waste_forecast: 0, critical_items: [] })
  const [showScanner, setShowScanner] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [pData, iData] = await Promise.all([getProducts(), getInsights()])
      setProducts(pData)
      setInsights(iData)
    } catch (err) {
      console.error("Fetch Error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDelete = async (id: number) => {
    await deleteProduct(id)
    fetchData()
  }

  const handleScan = async (data: string) => {
    // Expecting JSON from QR: {"name": "Test", "category": "medical", "expiry_date": "2024-12-30", "batch": "XYZ-123"}
    try {
      const parsed = JSON.parse(data)
      await addProduct({
        name: parsed.name,
        category: parsed.category || 'supermarket',
        expiry_date: parsed.expiry_date,
        batch_number: parsed.batch || 'AUTO-SCANNED',
        quantity: 1
      })
      setShowScanner(false)
      fetchData()
    } catch (e) {
      alert("Invalid QR format. Use: {\"name\": \"...\", \"category\": \"...\", \"expiry_date\": \"YYYY-MM-DD\"}")
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-white to-rose-300 bg-clip-text text-transparent">
            Smart Expiry
          </h1>
          <p className="text-slate-400">AI-Powered Inventory Intelligence</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowScanner(true)}
            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 px-6 py-3 rounded-full font-bold transition-all neon-rose"
          >
            <Camera size={20} /> Smart Scan
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Total Items</p>
            <h3 className="text-3xl font-bold">{products.length}</h3>
          </div>
          <Package className="text-rose-300" size={32} />
        </div>
        <div className="glass-card p-6 border-l-4 border-l-rose-500 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Waste Risk (AI)</p>
            <h3 className="text-3xl font-bold text-rose-500">{insights.waste_forecast} Items</h3>
          </div>
          <AlertTriangle className="text-rose-500" size={32} />
        </div>
        <div className="glass-card p-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">System Status</p>
            <h3 className="text-3xl font-bold text-emerald-400">Monitoring</h3>
          </div>
          <BarChart3 className="text-emerald-400" size={32} />
        </div>
      </div>

      {/* Main List */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
          <h2 className="text-xl font-bold">Inventory Feed</h2>
          <span className="text-xs bg-white/10 px-3 py-1 rounded-full uppercase tracking-tighter">Live Monitor</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-slate-400 text-sm">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Sector</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Expiry</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {products.map((p) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={p.id} 
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-xs text-slate-500">Batch: {p.batch_number}</div>
                    </td>
                    <td className="px-6 py-4 uppercase text-xs font-mono text-rose-300/80">{p.category}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold ${
                        p.remaining_days < 5 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50' : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {p.remaining_days < 0 ? 'Expired' : `${p.remaining_days} Days Left`}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center gap-2 text-sm">
                      <Calendar size={14} className="text-slate-500" />
                      {p.expiry_date}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(p.id)} className="text-slate-500 hover:text-rose-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {products.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">No inventory tracked. Click "Smart Scan" to begin.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showScanner && <Scanner onScan={handleScan} onClose={() => setShowScanner(false)} />}
    </div>
  )
}
