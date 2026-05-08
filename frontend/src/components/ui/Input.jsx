export default function Input({ label, error, className = '', ...props }) {
  return (
    <label className={`flex flex-col gap-2 text-sm ${className}`}>
      {label && <span className="text-white/70">{label}</span>}
      <input className="input-field" {...props} />
      {error && <span className="text-xs text-danger">{error}</span>}
    </label>
  )
}
