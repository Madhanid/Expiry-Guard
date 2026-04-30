import axios from 'axios'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export const getProducts = () => axios.get(`${API_BASE}/api/products`).then(res => res.data)
export const getInsights = () => axios.get(`${API_BASE}/api/insights`).then(res => res.data)
export const deleteProduct = (id: number) => axios.delete(`${API_BASE}/api/products/${id}`)
export const addProduct = (data: any) => axios.post(`${API_BASE}/api/products`, data).then(res => res.data)
