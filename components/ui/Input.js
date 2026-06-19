export default function Input({ label, error, className = '', id, ...props }) {
  const generatedId = id || `field-${Math.random().toString(36).slice(2, 9)}`
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={generatedId} className="block text-sm font-medium text-zinc-700">
          {label}
        </label>
      )}
      <input
        id={generatedId}
        className={`block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
