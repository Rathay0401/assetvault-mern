import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, Wallet, CheckCircle2, Users,
  Wrench, Archive, RefreshCw, Plus,
  AlertCircle, Loader2
} from 'lucide-react'
import { assetService } from '../services/assetService'
import StatCard from '../components/dashboard/StatCard'
import DashboardCharts from '../components/dashboard/DashboardCharts'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    assetService.getStats(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setStats(data)
        setLastUpdated(new Date())
        setError('')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(
          err.response?.data?.message ||
          'Unable to connect to the AssetVault backend. Please try again.'
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [refreshKey])

  function refresh() {
    setLoading(true)
    setError('')
    setRefreshKey((value) => value + 1)
  }

  const cards = stats ? [
    { label: 'Total Assets', value: stats.totalAssets, icon: Package, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Asset Value', value: currency.format(stats.totalValue), icon: Wallet, color: 'bg-violet-50 text-violet-600' },
    { label: 'Available', value: stats.availableAssets, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Allocated', value: stats.allocatedAssets, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Maintenance', value: stats.maintenanceAssets, icon: Wrench, color: 'bg-amber-50 text-amber-600' },
    { label: 'Retired', value: stats.retiredAssets, icon: Archive, color: 'bg-slate-100 text-slate-600' },
  ] : []

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Asset Intelligence
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your IT assets, inventory value and lifecycle status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            to="/assets/new"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} /> Add Asset
          </Link>
        </div>
      </div>

      {loading && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-700">
          <Loader2 size={19} className="animate-spin" />
          Loading asset statistics...
        </div>
      )}

      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          <span className="flex-1">{error}</span>
          <button onClick={refresh} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {cards.map((card) => <StatCard key={card.label} {...card} />)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Inventory Analytics</h2>
            {lastUpdated && (
              <p className="text-xs text-slate-500">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>

          <DashboardCharts stats={stats} />

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className={`h-2 w-2 rounded-full ${error ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {error ? 'Showing last retrieved data' : 'Statistics retrieved from AssetVault database'}
          </div>
        </>
      )}
    </div>
  )
}
