import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, LoaderCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import AssetForm from '../components/assets/AssetForm'
import { assetService } from '../services/assetService'

export default function EditAsset() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [asset, setAsset] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadAsset() {
      setLoading(true)
      setError('')

      try {
        const response = await assetService.getAsset(id)

        if (active) {
          setAsset(response.data)
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to retrieve asset details.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAsset()

    return () => {
      active = false
    }
  }, [id])

  async function handleUpdate(payload) {
    await assetService.updateAsset(id, payload)
    toast.success('Asset updated successfully')
    navigate('/assets')
  }

  return (
    <div className="space-y-6">
      <Link
        to="/assets"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Inventory
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
          Asset Management
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Edit Asset
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Update existing asset information.
        </p>
      </div>

      {loading ? (
        <div role="status" className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-slate-500">
          <LoaderCircle className="animate-spin" size={22} />
          Loading asset details...
        </div>
      ) : error || !asset ? (
        <div role="alert" className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <AlertCircle size={22} />
          {error || 'Asset not found'}
        </div>
      ) : asset.status === 'Retired' ? (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
          <h2 className="font-semibold">Retired asset</h2>
          <p className="mt-2 text-sm">
            {asset.assetTag} - {asset.name} has been permanently retired and cannot be edited.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <p className="text-xs text-slate-500">Editing asset</p>
              <p className="mt-1 font-semibold text-slate-900">
                {asset.assetTag} - {asset.name}
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              {asset.status}
            </span>
          </div>

          <AssetForm
            key={asset._id}
            initialValues={asset}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
          />
        </>
      )}
    </div>
  )
}
