export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  onClick,
  disabled = false,
}) {
  const base = 'rounded-xl px-5 py-3 text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed'
  const variants = {
    primary: 'button-gradient text-white shadow-glow',
    secondary: 'bg-white/10 text-white border border-white/15',
    ghost: 'bg-white/5 text-white border border-white/10',
    danger: 'bg-danger text-white',
    success: 'bg-success text-white',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
    >
      {children}
    </button>
  )
}
