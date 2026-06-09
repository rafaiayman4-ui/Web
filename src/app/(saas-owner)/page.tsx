"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Layers, Users, Clock, Store, Loader2, TrendingUp, DollarSign, RefreshCw, AlertTriangle } from "lucide-react"
import { apiFetch, isLoggedIn } from "@/lib/api"
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area
} from 'recharts'

const fetcher = (url: string) => apiFetch(url).then(res => res.data)

type Stats = {
  totalShops: number
  pendingShops: number
  activeShops: number
  totalUsers: number
}

export default function GlobalDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [statsError, setStatsError] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const { data: growthData, error: growthError, mutate: mutateGrowth } = useSWR('/analytics/shops/growth', fetcher)
  const { data: revenueData, error: revenueError, mutate: mutateRevenue } = useSWR('/analytics/revenue', fetcher)

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true)
    setStatsError(false)
    try {
      const [shopsRes, usersRes] = await Promise.all([
        apiFetch('/admin/shops'),
        apiFetch('/admin/users'),
      ])
      const shops = shopsRes.data || []
      const users = usersRes.data || []
      setStats({
        totalShops: shops.length,
        pendingShops: shops.filter((s: { status: string }) => s.status === 'PENDING').length,
        activeShops: shops.filter((s: { status: string }) => s.status === 'ACTIVE').length,
        totalUsers: users.length,
      })
      setLastRefreshed(new Date())
    } catch {
      setStatsError(true)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login")
      return
    }
    fetchStats()
  }, [router, fetchStats])

  const handleRefresh = () => {
    fetchStats(true)
    mutateGrowth()
    mutateRevenue()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  const cards = [
    { label: 'Total Shops', value: stats?.totalShops ?? 0, icon: <Store className="h-5 w-5 text-blue-600" />, bg: 'bg-blue-50' },
    { label: 'Active Shops', value: stats?.activeShops ?? 0, icon: <Layers className="h-5 w-5 text-emerald-600" />, bg: 'bg-emerald-50' },
    { label: 'Pending Approval', value: stats?.pendingShops ?? 0, icon: <Clock className="h-5 w-5 text-amber-600" />, bg: 'bg-amber-50' },
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: <Users className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-50' },
  ]

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Platform Overview</h1>
          <p className="text-slate-500 mt-2 font-medium">Real-time health monitoring of TaperHQ.</p>
        </div>
        <div className="flex items-center gap-3">
          {lastRefreshed && (
            <span className="hidden md:block text-xs text-slate-400 font-medium">
              Updated {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Live</span>
          </div>
        </div>
      </div>

      {statsError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-sm font-medium text-red-700">Failed to load stats. Check that the backend is running.</p>
          <button onClick={() => fetchStats(true)} className="ml-auto text-sm font-bold text-red-700 underline hover:text-red-800">Retry</button>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {cards.map(card => (
          <Card key={card.label} className="border-slate-200 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">{card.label}</CardTitle>
              <div className={`p-2 rounded-lg ${card.bg}`}>{card.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-800">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Growth Chart */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-slate-800">Shop Onboarding</CardTitle>
              <p className="text-xs font-medium mt-1 text-slate-400">Monthly new shop registrations.</p>
            </div>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </CardHeader>
          <CardContent className="h-75 w-full pt-4">
            {growthError ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <span className="text-sm font-medium">Could not load chart</span>
              </div>
            ) : !growthData ? (
              <div className="h-full w-full bg-slate-50 animate-pulse rounded-lg flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.12}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Revenue Chart */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-slate-800">Platform Revenue</CardTitle>
              <p className="text-xs font-medium mt-1 text-slate-400">Total gross revenue from bookings (DZD).</p>
            </div>
            <DollarSign className="w-5 h-5 text-emerald-500" />
          </CardHeader>
          <CardContent className="h-75 w-full pt-4">
            {revenueError ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <span className="text-sm font-medium">Could not load chart</span>
              </div>
            ) : !revenueData ? (
              <div className="h-full w-full bg-slate-50 animate-pulse rounded-lg flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {(stats?.pendingShops ?? 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="text-sm font-medium text-amber-800">
            You have <span className="font-bold">{stats?.pendingShops}</span> shop{stats?.pendingShops !== 1 ? 's' : ''} waiting for approval.{' '}
            <button onClick={() => router.push('/shops')} className="text-amber-900 underline font-bold hover:text-amber-700">
              Review now →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
