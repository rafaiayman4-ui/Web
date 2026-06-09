"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, RefreshCw, CheckCircle2 } from "lucide-react"
import { apiFetch, updateShopPlan } from "@/lib/api"

type Shop = {
  id: string;
  name: string;
  city: string;
  status: string;
  plan: string;
}

export default function SubscriptionsPage() {
  const [shops, setShops] = useState<Shop[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState("")

  useEffect(() => {
    fetchShops()
  }, [])

  const fetchShops = async () => {
    try {
      const res = await apiFetch('/admin/shops')
      if (res.success) {
        setShops(res.data || [])
      }
    } catch {
      console.error("Failed to fetch shops")
    } finally {
      setLoading(false)
    }
  }

  const handlePlanChange = async (shopId: string, newPlan: string) => {
    setUpdatingId(shopId)
    setSuccessMessage("")
    try {
      const res = await updateShopPlan(shopId, newPlan)
      if (res.success) {
        setShops(prev => prev.map(s => s.id === shopId ? { ...s, plan: newPlan } : s))
        setSuccessMessage("Plan updated successfully!")
        setTimeout(() => setSuccessMessage(""), 3000)
      } else {
        alert(res.message || "Failed to update plan")
      }
    } catch (err) {
      alert("Network error updating plan")
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  const activeCount = shops.filter(s => s.status === 'ACTIVE').length;
  const proCount = shops.filter(s => s.plan === 'PRO').length;

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Subscription Management</h1>
          <p className="text-slate-500 mt-2 font-medium">Manage billing tiers and access levels for all shops.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm font-bold text-slate-600 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
            Total Shops: <span className="text-blue-600">{shops.length}</span>
          </div>
          <div className="text-sm font-bold text-slate-600 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
            PRO Subscriptions: <span className="text-emerald-600">{proCount}</span>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-bold px-4 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {successMessage}
        </div>
      )}

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-800">All Shops</CardTitle>
          <CardDescription>Change a shop's plan instantly using the dropdown below.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 rounded-tl-lg">Shop Name</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 rounded-tr-lg">Plan Tier</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((shop) => (
                  <tr key={shop.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {shop.name}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">
                      {shop.city || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase ${
                        shop.status === 'ACTIVE' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : shop.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                      }`}>
                        {shop.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <select
                          value={shop.plan || 'FREE'}
                          onChange={(e) => handlePlanChange(shop.id, e.target.value)}
                          disabled={updatingId === shop.id}
                          className={`text-sm font-bold rounded-lg border-slate-200 px-3 py-1.5 focus:ring-2 focus:ring-blue-500 ${
                            updatingId === shop.id ? 'opacity-50' : ''
                          } ${
                            shop.plan === 'PRO' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            shop.plan === 'ENTERPRISE' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            'bg-slate-50 text-slate-700'
                          }`}
                        >
                          <option value="FREE">FREE</option>
                          <option value="PRO">PRO</option>
                          <option value="ENTERPRISE">ENTERPRISE</option>
                        </select>
                        {updatingId === shop.id && (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {shops.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500 font-medium">
                      No shops found in the system.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
