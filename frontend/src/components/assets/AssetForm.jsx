import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Save, LoaderCircle } from 'lucide-react'

const categories = [
  'Laptop', 'Desktop', 'Monitor', 'Printer',
  'Networking', 'Mobile', 'Accessories', 'Other'
]

const conditions = ['New', 'Good', 'Fair', 'Poor', 'Damaged']

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

const fields = [
  { name: 'assetTag', label: 'Asset Tag', required: true, maxLength: 30, placeholder: 'AV-001' },
  { name: 'name', label: 'Asset Name', required: true, maxLength: 100, placeholder: 'Dell Latitude 5440' },
  { name: 'category', label: 'Category', required: true, options: categories },
  { name: 'manufacturer', label: 'Manufacturer', maxLength: 100, placeholder: 'Dell' },
  { name: 'serialNumber', label: 'Serial Number', maxLength: 100 },
  { name: 'condition', label: 'Condition', options: conditions },
  { name: 'purchaseDate', label: 'Purchase Date', type: 'date' },
  { name: 'purchaseCost', label: 'Purchase Cost (INR)', type: 'number', min: 0, step: '0.01' },
  { name: 'department', label: 'Department', maxLength: 100 },
  { name: 'location', label: 'Location', maxLength: 150 }
]

export default function AssetForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Asset'
}) {
  const [values, setValues] = useState(() => ({
    assetTag: initialValues.assetTag ?? '',
    name: initialValues.name ?? '',
    category: initialValues.category ?? '',
    manufacturer: initialValues.manufacturer ?? '',
    serialNumber: initialValues.serialNumber ?? '',
    condition: initialValues.condition ?? 'Good',
    purchaseDate: initialValues.purchaseDate?.slice(0, 10) ?? '',
    purchaseCost: initialValues.purchaseCost ?? '',
    department: initialValues.department ?? '',
    location: initialValues.location ?? '',
    notes: initialValues.notes ?? ''
  }))

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target

    setValues(previous => ({
      ...previous,
      [name]: value
    }))

    setFieldErrors(previous => ({
      ...previous,
      [name]: undefined
    }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setFieldErrors({})

    const errors = {}

    if (!values.assetTag.trim()) {
      errors.assetTag = 'Asset tag is required'
    }

    if (!values.name.trim()) {
      errors.name = 'Asset name is required'
    }

    if (!categories.includes(values.category)) {
      errors.category = 'Select a valid category'
    }

    const cost = Number(values.purchaseCost || 0)

    if (!Number.isFinite(cost) || cost < 0) {
      errors.purchaseCost = 'Enter a valid non-negative cost'
    }

    if (Object.keys(errors).length) {
      setFieldErrors(errors)
      return
    }

    const payload = {
      assetTag: values.assetTag.trim().toUpperCase(),
      name: values.name.trim(),
      category: values.category,
      manufacturer: values.manufacturer.trim(),
      serialNumber: values.serialNumber.trim(),
      condition: values.condition,
      purchaseDate: values.purchaseDate || null,
      purchaseCost: cost,
      department: values.department.trim(),
      location: values.location.trim(),
      notes: values.notes.trim()
    }

    setSaving(true)

    try {
      await onSubmit(payload)
    } catch (err) {
      const response = err.response?.data

      setError(
        response?.message ||
        'Unable to save asset. Please try again.'
      )

      if (Array.isArray(response?.errors)) {
        setFieldErrors(
          Object.fromEntries(
            response.errors.map(item => [
              item.field,
              item.message
            ])
          )
        )
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Asset Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter the identification, purchase and location details.
        </p>

        <fieldset disabled={saving} className="mt-6 grid gap-5 md:grid-cols-2">
          {fields.map(field => (
            <div key={field.name}>
              <label htmlFor={field.name} className="mb-2 block text-sm font-medium text-slate-700">
                {field.label}
                {field.required && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </label>

              {field.options ? (
                <select
                  id={field.name}
                  name={field.name}
                  value={values[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  className={inputClass}
                  aria-invalid={Boolean(fieldErrors[field.name])}
                >
                  {field.required && (
                    <option value="">Select category</option>
                  )}

                  {field.options.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || 'text'}
                  value={values[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  min={field.min}
                  step={field.step}
                  className={inputClass}
                  aria-invalid={Boolean(fieldErrors[field.name])}
                />
              )}

              {fieldErrors[field.name] && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {fieldErrors[field.name]}
                </p>
              )}
            </div>
          ))}

          <div className="md:col-span-2">
            <label htmlFor="notes" className="mb-2 block text-sm font-medium text-slate-700">
              Additional Notes
            </label>

            <textarea
              id="notes"
              name="notes"
              value={values.notes}
              onChange={handleChange}
              rows={4}
              maxLength={1000}
              placeholder="Enter additional asset information..."
              className={inputClass}
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {values.notes.length}/1000
            </p>

            {fieldErrors.notes && (
              <p role="alert" className="text-xs text-red-600">
                {fieldErrors.notes}
              </p>
            )}
          </div>
        </fieldset>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <Link
          to="/assets"
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}

          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
