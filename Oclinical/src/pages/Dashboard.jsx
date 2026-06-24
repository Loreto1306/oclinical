import { Link } from 'react-router-dom'
import {
  PlusCircleIcon,
  ArrowRightIcon,
  ChartBarIcon,
  ClockIcon,
  PaperAirplaneIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline'

const cards = [
  { label: 'Guias este mês',    value: '—',    sub: 'Consulta + SP/SADT', Icon: ChartBarIcon,       border: 'border-l-blue-500' },
  { label: 'Aguardando lote',   value: '—',    sub: 'Status: pronta',     Icon: ClockIcon,          border: 'border-l-amber-400' },
  { label: 'Lotes enviados',    value: '—',    sub: 'Prevent Senior',     Icon: PaperAirplaneIcon,  border: 'border-l-emerald-500' },
  { label: 'Valor apresentado', value: 'R$ —', sub: 'Mês atual',          Icon: CurrencyDollarIcon, border: 'border-l-slate-400' },
]

export default function Dashboard() {
  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Prevent Senior · Junho 2026</p>
        </div>
        <Link
          to="/guias/nova"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
            text-white text-sm font-semibold px-4 py-2.5 rounded-md transition shadow-sm"
        >
          <PlusCircleIcon className="w-4 h-4" />
          Nova Guia
        </Link>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, sub, Icon, border }) => (
          <div
            key={label}
            className={`bg-white rounded-lg border border-slate-200 border-l-4 ${border} p-5 shadow-sm`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-xs font-semibold text-slate-600 mt-1">{label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
              </div>
              <Icon className="w-5 h-5 text-slate-300 mt-0.5" />
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 flex items-center justify-between">
        <div>
          <p className="font-semibold text-slate-800 text-sm">Pronto para começar?</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Cadastre a operadora, profissionais e pacientes para lançar sua primeira guia.
          </p>
        </div>
        <Link
          to="/guias/nova"
          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-semibold shrink-0 ml-8"
        >
          Lançar guia <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>

    </div>
  )
}
