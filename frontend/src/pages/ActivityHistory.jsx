import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  Archive,
  ArrowUpRight,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  History,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Undo2,
  UserPlus,
  Wrench,
  AlertCircle,
} from 'lucide-react'
import { assetService } from '../services/assetService'

const ACTIVITY_TYPES = [
  'Created',
  'Updated',
  'Allocated',
  'Returned',
  'Maintenance Started',
  'Maintenance Completed',
  'Retired',
]

const activityStyles = {
  Created: {
    icon: Plus,
    color: 'bg-emerald-50 text-emerald-600',
  },
  Updated: {
    icon: Pencil,
    color: 'bg-blue-50 text-blue-600',
  },
  Allocated: {
    icon: UserPlus,
    color: 'bg-indigo-50 text-indigo-600',
  },
  Returned: {
    icon: Undo2,
    color: 'bg-sky-50 text-sky-600',
  },
  'Maintenance Started': {
    icon: Wrench,
    color: 'bg-amber-50 text-amber-600',
  },
  'Maintenance Completed': {
    icon: CheckCircle,
    color: 'bg-green-50 text-green-600',
  },
  Retired: {
    icon: Archive,
    color: 'bg-rose-50 text-rose-600',
  },
}

const PAGE_SIZE = 10

function formatDate(timestamp) {
  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SummaryCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-1 break-words text-xl font-bold text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  )
}

function ActivityItem({ event }) {
  const style = activityStyles[event.action] || {
    icon: Activity,
    color: 'bg-slate-100 text-slate-600',
  }

  const Icon = style.icon

  return (
    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 transition-colors last:border-b-0 hover:bg-slate-50 sm:flex-row sm:items-center">

      <div className={`w-fit shrink-0 rounded-xl p-3 ${style.color}`}>
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-slate-900">
            {event.action}
          </h3>

          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style.color}`}>
            {event.action}
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-600">
          {event.description}
        </p>

        <Link
          to={`/assets/${event.assetId}`}
          className="mt-2 inline-flex flex-wrap items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          {event.assetTag} · {event.assetName}
          <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
        <Clock size={14} />
        {formatDate(event.timestamp)}
      </div>
    </div>
  )
}

export default function ActivityHistory() {
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [summary, setSummary] = useState({
    totalEvents: 0,
    assetsTracked: 0,
  })

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const params = {
          page,
          limit: PAGE_SIZE,
        }

        if (search.trim()) {
          params.search = search.trim()
        }

        if (action) {
          params.action = action
        }

        const response = await assetService.getGlobalActivity(
          params,
          controller.signal
        )

        if (controller.signal.aborted) return

        setEvents(response.data || [])

        setSummary(
          response.summary || {
            totalEvents: 0,
            assetsTracked: 0,
          }
        )

        setPagination(
          response.pagination || {
            page: 1,
            limit: PAGE_SIZE,
            total: 0,
            totalPages: 0,
          }
        )
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err.response?.data?.message ||
            'Unable to load activity history. Please try again.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search, action, page, refreshKey])

  function handleSearch(value) {
    setLoading(true)
    setSearch(value)
    setPage(1)
  }

  function handleAction(value) {
    setLoading(true)
    setAction(value)
    setPage(1)
  }

  function clearFilters() {
    setLoading(true)
    setSearch('')
    setAction('')
    setPage(1)
    setRefreshKey((value) => value + 1)
  }

  function refresh() {
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }

  function changePage(value) {
    setLoading(true)
    setPage(value)
  }

  const firstRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1

  const lastRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  )

  const hasFilters = Boolean(search.trim() || action)

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Activity History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor asset lifecycle events across your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <SummaryCard
          icon={Activity}
          label={hasFilters ? 'Matching Events' : 'Total Events'}
          value={loading || error ? '—' : summary.totalEvents}
          color="bg-indigo-50 text-indigo-600"
        />

        <SummaryCard
          icon={Package}
          label={hasFilters ? 'Matching Assets' : 'Assets Tracked'}
          value={loading || error ? '—' : summary.assetsTracked}
          color="bg-emerald-50 text-emerald-600"
        />

        <SummaryCard
          icon={Clock}
          label="Events on This Page"
          value={loading || error ? '—' : events.length}
          color="bg-blue-50 text-blue-600"
        />

      </div>

      {/* SEARCH AND FILTERS */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-3 lg:flex-row">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search activity history"
              placeholder="Search by asset, tag or activity..."
              value={search}
              maxLength={100}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <select
              aria-label="Filter by activity type"
              value={action}
              onChange={(event) =>
                handleAction(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm outline-none focus:border-indigo-500 lg:w-64"
            >
              <option value="">All Activities</option>

              {ACTIVITY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              Clear Filters
            </button>
          )}

        </div>
      </div>

      {/* ACTIVITY LIST */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-2">
            <History size={20} className="text-indigo-600" />

            <h2 className="font-semibold text-slate-900">
              Activity Timeline
            </h2>
          </div>

          <span className="text-xs text-slate-500">
            Newest first
          </span>
        </div>

        {loading ? (
          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-3"
          >
            <Loader2
              size={30}
              className="animate-spin text-indigo-600"
            />

            <p className="text-sm text-slate-500">
              Loading activity history...
            </p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center"
          >
            <AlertCircle size={36} className="text-red-500" />

            <h3 className="font-semibold text-slate-900">
              Unable to load activities
            </h3>

            <p className="text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">

            <div className="rounded-2xl bg-slate-100 p-4">
              <History size={32} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-900">
              No activity found
            </h3>

            <p className="text-sm text-slate-500">
              {hasFilters
                ? 'Try changing your search or activity filter.'
                : 'Asset lifecycle events will appear here.'}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-indigo-600 hover:underline"
              >
                Clear Filters
              </button>
            )}

          </div>
        ) : (
          events.map((event) => (
            <ActivityItem
              key={`${event.assetId}-${event.eventIndex}`}
              event={event}
            />
          ))
        )}

        {/* PAGINATION */}

        {!loading && !error && pagination.total > 0 && (
          <div className="flex flex-col gap-4 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-sm text-slate-500">
              Showing {firstRecord}–{lastRecord} of{' '}
              {pagination.total} events
            </p>

            <div className="flex items-center gap-2">

              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => changePage(page - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
                {page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pagination.totalPages}
                onClick={() => changePage(page + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>

            </div>
          </div>
        )}

      </div>

      <p className="text-xs text-slate-400">
        Activity history includes recorded lifecycle events for existing
        and retired assets. Permanently deleted assets are excluded.
      </p>

    </div>
  )
}