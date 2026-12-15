import { Suspense, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  ShieldCheck, LayoutDashboard, Package,
  PlusCircle, History, Menu, X, ChevronRight
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Asset Inventory', path: '/assets', icon: Package },
  { label: 'Add Asset', path: '/assets/new', icon: PlusCircle },
  { label: 'Activity History', path: '/activity', icon: History },
]

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 border-b border-slate-800 px-6 py-7">
          <div className="rounded-xl bg-indigo-600 p-2.5">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">AssetVault</h1>
            <p className="text-xs text-slate-400">IT Asset Management</p>
          </div>
          <button
            aria-label="Close menu"
            className="ml-auto lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-slate-500">
            WORKSPACE
          </p>
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-5">
          <p className="text-sm font-medium">AssetVault Workspace</p>
          <p className="mt-1 text-xs text-slate-500">Inventory & Lifecycle Management</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open menu"
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
            <span className="text-sm text-slate-500">Workspace</span>
            <ChevronRight size={15} className="text-slate-400" />
            <span className="text-sm font-semibold">Asset Management</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              AV
            </div>
            <span className="hidden text-sm font-medium sm:block">Workspace</span>
          </div>
        </header>

        <main className="mx-auto max-w-screen-2xl p-5 lg:p-8">
  <Suspense
    fallback={
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

        <p className="mt-4 text-sm font-semibold text-slate-700">
          Loading workspace
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Preparing your asset management view...
        </p>
      </div>
    }
  >
    <Outlet />
  </Suspense>
</main>
      </div>
    </div>
  )
}
