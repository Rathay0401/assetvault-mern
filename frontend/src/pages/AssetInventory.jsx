import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, Plus, RefreshCw, Package,
  ChevronLeft, ChevronRight, Eye, Pencil,
  Trash2, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { assetService } from '../services/assetService'

const categories = [
  'Laptop', 'Desktop', 'Monitor', 'Printer',
  'Networking', 'Mobile', 'Accessories', 'Other'
]

const statuses = [
  'Available', 'Allocated', 'Maintenance', 'Retired'
]

const conditions = ['New', 'Good', 'Fair', 'Poor', 'Damaged']

const statusStyles = {
  Available: 'bg-emerald-50 text-emerald-700',
  Allocated: 'bg-blue-50 text-blue-700',
  Maintenance: 'bg-amber-50 text-amber-700',
  Retired: 'bg-slate-100 text-slate-600',
}

const fieldClass =
  'rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function AssetInventory() {
  const [assets, setAssets] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [condition, setCondition] = useState('')
  const [sort, setSort] = useState('createdAt:desc')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()

    async function loadAssets() {
      setLoading(true)
      setError('')

      try {
        const [sortBy, sortOrder] = sort.split(':')

        const result = await assetService.getAssets({
          page,
          limit: 10,
          sortBy,
          sortOrder,
          ...(debouncedSearch && { search: debouncedSearch }),
          ...(category && { category }),
          ...(status && { status }),
          ...(condition && { condition }),
        }, controller.signal)

        if (!controller.signal.aborted) {
          setAssets(result.data)
          setPagination(result.pagination)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            'Unable to retrieve asset inventory.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadAssets()
    return () => controller.abort()
  }, [page, debouncedSearch, category, status, condition, sort, refresh])

  function resetFilters() {
    setSearch('')
    setDebouncedSearch('')
    setCategory('')
    setStatus('')
    setCondition('')
    setSort('createdAt:desc')
    setPage(1)
  }

  async function handleDelete(asset) {
    if (asset.status !== 'Available') return

    if (!window.confirm(`Delete asset ${asset.assetTag}? This cannot be undone.`)) {
      return
    }

    setDeleting(asset._id)

    try {
      await assetService.deleteAsset(asset._id)
      toast.success('Asset deleted successfully')

      if (assets.length === 1 && page > 1) {
        setPage(page - 1)
      }

      setRefresh(value => value + 1)
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to delete asset'
      )
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Asset Management
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Asset Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track, organize and manage your organization's IT assets.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setRefresh(value => value + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <Link
            to="/assets/new"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Add Asset
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search size={18} className="absolute left-3 top-3 text-slate-400" />
            <input
              aria-label="Search assets"
              placeholder="Search assets..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              className={`${fieldClass} w-full pl-10`}
            />
          </div>

          <select
            aria-label="Category"
            value={category}
            onChange={event => {
              setCategory(event.target.value)
              setPage(1)
            }}
            className={fieldClass}
          >
            <option value="">All Categories</option>
            {categories.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            aria-label="Status"
            value={status}
            onChange={event => {
              setStatus(event.target.value)
              setPage(1)
            }}
            className={fieldClass}
          >
            <option value="">All Statuses</option>
            {statuses.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            aria-label="Condition"
            value={condition}
            onChange={event => {
              setCondition(event.target.value)
              setPage(1)
            }}
            className={fieldClass}
          >
            <option value="">All Conditions</option>
            {conditions.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            aria-label="Sort assets"
            value={sort}
            onChange={event => {
              setSort(event.target.value)
              setPage(1)
            }}
            className={fieldClass}
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="name:asc">Name A-Z</option>
            <option value="name:desc">Name Z-A</option>
            <option value="assetTag:asc">Asset Tag</option>
            <option value="purchaseCost:desc">Highest Value</option>
            <option value="purchaseCost:asc">Lowest Value</option>
          </select>

          <button
            onClick={resetFilters}
            className="px-2 text-sm font-medium text-indigo-600 hover:underline"
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-900">Registered Assets</h2>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {pagination.total} assets
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading inventory...
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle size={32} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => setRefresh(value => value + 1)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : assets.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <Package size={40} className="text-slate-300" />
            <h3 className="font-semibold text-slate-800">No assets found</h3>
            <p className="text-sm text-slate-500">
              Try changing your filters or registering a new asset.
            </p>
            <button
              onClick={resetFilters}
              className="text-sm font-medium text-indigo-600"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {[
                    'Asset', 'Category', 'Status', 'Condition',
                    'Assigned To', 'Value', 'Actions'
                  ].map(label => (
                    <th key={label} className="px-5 py-4 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {assets.map(asset => (
                  <tr key={asset._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {asset.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {asset.assetTag}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{asset.category}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[asset.status] || 'bg-slate-100 text-slate-600'}`}>
                        {asset.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{asset.condition}</td>
                    <td className="px-5 py-4 text-slate-600">{asset.assignedTo || 'Unassigned'}</td>
                    <td className="px-5 py-4 font-medium">
                      {currency.format(asset.purchaseCost || 0)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/assets/${asset._id}`}
                          title="View asset"
                          aria-label={`View ${asset.assetTag}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          to={`/assets/${asset._id}/edit`}
                          title="Edit asset"
                          aria-label={`Edit ${asset.assetTag}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          disabled={asset.status !== 'Available' || deleting === asset._id}
                          onClick={() => handleDelete(asset)}
                          title={asset.status === 'Available' ? 'Delete asset' : 'Only available assets can be deleted'}
                          aria-label={`Delete ${asset.assetTag}`}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Page {page} of {Math.max(1, pagination.totalPages)}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage(value => value - 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage(value => value + 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
