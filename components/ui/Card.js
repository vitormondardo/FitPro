export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
