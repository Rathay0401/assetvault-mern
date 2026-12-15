import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Package,
  Pencil,
  Trash2,
  UserPlus,
  RotateCcw,
  Wrench,
  CheckCircle,
  Archive,
  Clock,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { assetService } from '../services/assetService'

const statusStyles = {
  Available: 'bg-emerald-50 text-emerald-700',
  Allocated: 'bg-blue-50 text-blue-700',
  Maintenance: 'bg-amber-50 text-amber-700',
  Retired: 'bg-slate-100 text-slate-600',
}

const buttonStyle =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50'

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Not specified'
    : date.toLocaleString('en-IN')
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 break-words font-medium text-slate-800">
        {value ?? 'Not specified'}
      </p>
    </div>
  )
}

function getErrorMessage(error) {
  return (
    error.response?.data?.errors?.[0]?.message ||
    error.response?.data?.message ||
    'Unable to complete the request. Please try again.'
  )
}

export default function AssetDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [asset, setAsset] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [assignedTo, setAssignedTo] = useState('')
  const [showAllocation, setShowAllocation] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadAsset() {
      setLoading(true)
      setError('')
      setAsset(null)

      try {
        const response = await assetService.getAsset(id)

        if (active) {
          setAsset(response.data)
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadAsset()

    return () => {
      active = false
    }
  }, [id, refreshKey])

  async function performAction(action, message, confirmation) {
    if (busy) return

    if (confirmation && !window.confirm(confirmation)) {
      return
    }

    setBusy(true)

    try {
      const response = await action()

      setAsset(response.data)
      setShowAllocation(false)
      setAssignedTo('')
      toast.success(message)
    } catch (err) {
      toast.error(getErrorMessage(err))

      if (err.response?.status === 409) {
        setRefreshKey((previous) => previous + 1)
      }
    } finally {
      setBusy(false)
    }
  }

  function handleAllocation(event) {
    event.preventDefault()

    const assignee = assignedTo.trim()

    if (!assignee || assignee.length > 100) {
      toast.error('Enter a valid assignee name')
      return
    }

    performAction(
      () => assetService.allocateAsset(id, {
        assignedTo: assignee,
      }),
      'Asset allocated successfully'
    )
  }

  async function handleDelete() {
    if (busy || asset?.status !== 'Available') return

    if (
      !window.confirm(
        'Permanently delete this asset and its activity history? This cannot be undone.'
      )
    ) {
      return
    }

    setBusy(true)

    try {
      await assetService.deleteAsset(id)
      toast.success('Asset deleted successfully')
      navigate('/assets')
    } catch (err) {
      toast.error(getErrorMessage(err))
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <RefreshCw
          size={28}
          className="animate-spin text-indigo-600"
        />
        <span className="ml-3 text-slate-500">
          Loading asset details...
        </span>
      </div>
    )
  }

  if (error || !asset) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
        <AlertCircle
          size={36}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Unable to load asset
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error || 'Asset not found'}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/assets"
            className={`${buttonStyle} border border-slate-200`}
          >
            Back to Inventory
          </Link>

          <button
            onClick={() => setRefreshKey((value) => value + 1)}
            className={`${buttonStyle} bg-indigo-600 text-white`}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const history = [...(asset.history || [])].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  )

  return (
    <div className="space-y-6">
      <Link
        to="/assets"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Asset Inventory
      </Link>

      {/* Asset header */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">
              <Package size={32} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                Asset Details
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-900">
                {asset.name}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {asset.assetTag}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                statusStyles[asset.status] || statusStyles.Retired
              }`}
            >
              {asset.status}
            </span>

            {asset.status !== 'Retired' && !busy && (
              <Link
                to={`/assets/${id}/edit`}
                className={`${buttonStyle} border border-slate-200 text-slate-700`}
              >
                <Pencil size={16} />
                Edit Asset
              </Link>
            )}

            {asset.status === 'Available' && (
              <button
                onClick={handleDelete}
                disabled={busy}
                className={`${buttonStyle} border border-red-200 text-red-600 hover:bg-red-50`}
              >
                <Trash2 size={16} />
                Delete
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">

        {/* Asset information */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            Asset Information
          </h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Asset Tag" value={asset.assetTag} />
            <DetailItem label="Asset Name" value={asset.name} />
            <DetailItem label="Category" value={asset.category} />

            <DetailItem
              label="Manufacturer"
              value={asset.manufacturer || 'Not specified'}
            />

            <DetailItem
              label="Serial Number"
              value={asset.serialNumber || 'Not specified'}
            />

            <DetailItem
              label="Condition"
              value={asset.condition}
            />

            <DetailItem
              label="Purchase Cost"
              value={formatCurrency(asset.purchaseCost)}
            />

            <DetailItem
              label="Purchase Date"
              value={
                asset.purchaseDate
                  ? new Date(asset.purchaseDate).toLocaleDateString('en-IN')
                  : 'Not specified'
              }
            />

            <DetailItem
              label="Department"
              value={asset.department || 'Not specified'}
            />

            <DetailItem
              label="Location"
              value={asset.location || 'Not specified'}
            />

            <DetailItem
              label="Assigned To"
              value={asset.assignedTo || 'Unassigned'}
            />

            <DetailItem
              label="Allocated At"
              value={formatDate(asset.allocatedAt)}
            />

            <DetailItem
              label="Created At"
              value={formatDate(asset.createdAt)}
            />

            <DetailItem
              label="Last Updated"
              value={formatDate(asset.updatedAt)}
            />
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <DetailItem
              label="Notes"
              value={asset.notes || 'No additional notes'}
            />
          </div>
        </section>

        {/* Lifecycle management */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Lifecycle Management
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage the operational status of this asset.
          </p>

          <div className="mt-6 flex flex-col gap-3">

            {asset.status === 'Available' && (
              <button
                disabled={busy}
                onClick={() => setShowAllocation(!showAllocation)}
                className={`${buttonStyle} bg-indigo-600 text-white hover:bg-indigo-700`}
              >
                <UserPlus size={18} />
                Allocate Asset
              </button>
            )}

            {showAllocation && asset.status === 'Available' && (
              <form
                onSubmit={handleAllocation}
                className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4"
              >
                <label
                  htmlFor="assignedTo"
                  className="block text-sm font-medium text-slate-700"
                >
                  Assigned To
                </label>

                <input
                  id="assignedTo"
                  value={assignedTo}
                  onChange={(event) => setAssignedTo(event.target.value)}
                  placeholder="Enter employee name"
                  maxLength={100}
                  required
                  disabled={busy}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />

                <button
                  type="submit"
                  disabled={busy}
                  className={`${buttonStyle} w-full bg-indigo-600 text-white`}
                >
                  Confirm Allocation
                </button>
              </form>
            )}

            {asset.status === 'Allocated' && (
              <button
                disabled={busy}
                onClick={() =>
                  performAction(
                    () => assetService.returnAsset(id),
                    'Asset returned successfully',
                    'Return this asset to available inventory?'
                  )
                }
                className={`${buttonStyle} bg-emerald-600 text-white`}
              >
                <RotateCcw size={18} />
                Return Asset
              </button>
            )}

            {['Available', 'Allocated'].includes(asset.status) && (
              <button
                disabled={busy}
                onClick={() =>
                  performAction(
                    () => assetService.startMaintenance(id),
                    'Maintenance started successfully',
                    'Send this asset for maintenance? Any current allocation will be cleared.'
                  )
                }
                className={`${buttonStyle} bg-amber-50 text-amber-700 hover:bg-amber-100`}
              >
                <Wrench size={18} />
                Start Maintenance
              </button>
            )}

            {asset.status === 'Maintenance' && (
              <button
                disabled={busy}
                onClick={() =>
                  performAction(
                    () => assetService.completeMaintenance(id),
                    'Maintenance completed successfully',
                    'Complete maintenance and return this asset to available inventory?'
                  )
                }
                className={`${buttonStyle} bg-emerald-600 text-white`}
              >
                <CheckCircle size={18} />
                Complete Maintenance
              </button>
            )}

            {['Available', 'Maintenance'].includes(asset.status) && (
              <button
                disabled={busy}
                onClick={() =>
                  performAction(
                    () => assetService.retireAsset(id),
                    'Asset retired successfully',
                    'Permanently retire this asset? This action cannot be reversed.'
                  )
                }
                className={`${buttonStyle} border border-red-200 text-red-600 hover:bg-red-50`}
              >
                <Archive size={18} />
                Retire Asset
              </button>
            )}

            {asset.status === 'Retired' && (
              <div className="rounded-xl bg-slate-100 p-4">
                <Archive
                  size={24}
                  className="mb-3 text-slate-500"
                />

                <p className="font-semibold text-slate-700">
                  Permanently Retired
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  This asset has reached the end of its lifecycle.
                  Further lifecycle operations are unavailable.
                </p>
              </div>
            )}

            {busy && (
              <p className="text-center text-sm text-indigo-600">
                Processing request...
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Activity timeline */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Activity History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Complete lifecycle and modification history.
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
            {history.length} events
          </span>
        </div>

        {history.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No activity recorded.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {history.map((event, index) => (
              <div
                key={event._id || index}
                className="flex gap-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Clock size={18} />
                </div>

                <div className="flex-1 border-b border-slate-100 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-800">
                      {event.action}
                    </p>

                    <span className="text-xs text-slate-500">
                      {formatDate(event.timestamp)}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}