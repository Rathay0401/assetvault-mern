import { ShieldCheck } from 'lucide-react'

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <ShieldCheck size={34} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">AssetVault</h1>
        <p className="mt-2 text-slate-500">IT Asset Inventory & Lifecycle Management</p>
        <div className="mt-6 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          Frontend foundation initialized
        </div>
      </section>
    </main>
  )
}
