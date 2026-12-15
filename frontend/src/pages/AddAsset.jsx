import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import AssetForm from '../components/assets/AssetForm'
import { assetService } from '../services/assetService'

export default function AddAsset() {
  const navigate = useNavigate()

  async function handleCreate(payload) {
    await assetService.createAsset(payload)
    toast.success('Asset registered successfully')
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
          Register New Asset
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Add a new IT asset to your organization's inventory.
        </p>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-700">
        New assets are automatically registered with Available status.
      </div>

      <AssetForm
        onSubmit={handleCreate}
        submitLabel="Register Asset"
      />
    </div>
  )
}
