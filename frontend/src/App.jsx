import { lazy } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import AppLayout from './components/layout/AppLayout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const AssetInventory = lazy(() => import('./pages/AssetInventory'))
const AddAsset = lazy(() => import('./pages/AddAsset'))
const EditAsset = lazy(() => import('./pages/EditAsset'))
const AssetDetails = lazy(() => import('./pages/AssetDetails'))
const ActivityHistory = lazy(() => import('./pages/ActivityHistory'))

function NotFoundPage() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">
        <FileQuestion size={32} />
      </div>

      <p className="mt-5 text-sm font-semibold tracking-widest text-indigo-600">
        ERROR 404
      </p>

      <h2 className="mt-2 text-2xl font-bold">
        Page Not Found
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for does not exist or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
      >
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}