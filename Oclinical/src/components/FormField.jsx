// Componente reutilizável de campo de formulário para os modais de Cadastro

export function FormField({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

const base =
  'w-full border border-slate-200 rounded-md px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-300 bg-white focus:outline-none focus:ring-2 ' +
  'focus:ring-blue-500 focus:border-transparent transition'

export function Input({ className = '', ...props }) {
  return <input className={`${base} ${className}`} {...props} />
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${base} ${className}`} {...props}>
      {children}
    </select>
  )
}

export function BtnPrimary({ children, ...props }) {
  return (
    <button
      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm
        font-semibold rounded-md transition shadow-sm disabled:opacity-50
        disabled:cursor-not-allowed"
      {...props}
    >
      {children}
    </button>
  )
}

export function BtnSecondary({ children, ...props }) {
  return (
    <button
      className="px-4 py-2 text-sm font-medium text-slate-600
        hover:text-slate-900 transition"
      {...props}
    >
      {children}
    </button>
  )
}
