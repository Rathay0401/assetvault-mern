import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Construction } from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import AssetInventory from './pages/AssetInventory'
import AddAsset from './pages/AddAsset'
import EditAsset from './pages/EditAsset'
import AssetDetails from './pages/AssetDetails'
import ActivityHistory from './pages/ActivityHistory'

function PendingPage({ title }) {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">
        <Construction size={32} />
      </div>
      <h2 className="mt-5 text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-slate-500">
        This module will be available in the next development phase.
      </p>
      <Link to="/" className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white">
        Back to Dashboard
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="assets" element={<AssetInventory />} />
          <Route path="assets/new" element={<AddAsset />} />
          <Route path="assets/:id/edit" element={<EditAsset />} />
<Route path="assets/:id" element={<AssetDetails />} />
          <Route path="activity" element={<ActivityHistory />} />
          <Route path="*" element={<PendingPage title="Page Not Found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}


