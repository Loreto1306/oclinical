import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  PlusCircleIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline'

const STATUS = {
  rascunho: { label: 'Rascunho', cls: 'bg-slate-100 text-slate-500' },
  pronta:   { label: 'Pronta',   cls: 'bg-emerald-50 text-emerald-700' },
  em_lote:  { label: 'Em lote',  cls: 'bg-blue-50 text-blue-700' },
  enviada:  { label: 'Enviada',  cls: 'bg-indigo-50 text-indigo-700' },
  paga:     { label: 'Paga',     cls: 'bg-green-50 text-green-700' },
  glosada:  { label: 'Glosada',  cls: 'bg-red-50 text-red-700' },
}

const INIT_GUIAS = [
  { id: 1, numeroGuia: '2026000001', paciente: 'Maria Oliveira', tipo: 'CONSULTA', data: '20/06/2026', valor: 150.00,  status: 'pronta'   },
  { id: 2, numeroGuia: '2026000002', paciente: 'João Silva',     tipo: 'SPSADT',   data: '21/06/2026', valor: 320.00,  status: 'rascunho' },
  { id: 3, numeroGuia: '2026000003', paciente: 'Ana Souza',      tipo: 'CONSULTA', data: '21/06/2026', valor: 150.00,  status: 'em_lote'  },
  { id: 4, numeroGuia: '2026000004', paciente: 'Carlos Lima',    tipo: 'SPSADT',   data: '22/06/2026', valor: 480.00,  status: 'pronta'   },
  { id: 5, numeroGuia: '2026000005', paciente: 'Beatriz Costa',  tipo: 'CONSULTA', data: '22/06/2026', valor: 150.00,  status: 'enviada'  },
]

function fmt(val) {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function ListaGuias() {
  const [guias,  setGuias]  = useState(INIT_GUIAS)
  const [filtro, setFiltro] = useState('todos')

  function marcarPronta(id) {
    setGuias((prev) =>
      prev.map((g) => g.id === id ? { ...g, status: 'pronta' } : g)
    )
  }

  const guiasFiltradas = filtro === 'todos'
    ? guias
    : guias.filter((g) => g.status === filtro)

  const contadores = Object.fromEntries(
    Object.keys(STATUS).map((k) => [k, guias.filter((g) => g.status === k).length])
  )

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Guias</h1>
          <p className="text-sm text-slate-500 mt-0.5">Consulta e SP/SADT emitidas</p>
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

      {/* Filtros de status */}
      <div className="flex items-center gap-1.5 mb-4 flex-wrap">
        <FunnelIcon className="w-4 h-4 text-slate-400 mr-1" />
        <button
          onClick={() => setFiltro('todos')}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition
            ${filtro === 'todos' ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
        >
          Todos ({guias.length})
        </button>
        {Object.entries(STATUS).map(([key, { label, cls }]) => (
          contadores[key] > 0 && (
            <button
              key={key}
              onClick={() => setFiltro(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition
                ${filtro === key
                  ? 'bg-slate-800 text-white'
                  : `bg-white border border-slate-200 text-slate-600 hover:bg-slate-50`}`}
            >
              {label} ({contadores[key]})
            </button>
          )
        ))}
      </div>

      {/* Tabela */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold
              text-slate-500 uppercase tracking-wide">
              <th className="px-5 py-3.5 text-left">Nº Guia</th>
              <th className="px-5 py-3.5 text-left">Paciente</th>
              <th className="px-5 py-3.5 text-left">Tipo</th>
              <th className="px-5 py-3.5 text-left">Data</th>
              <th className="px-5 py-3.5 text-right">Valor</th>
              <th className="px-5 py-3.5 text-left">Status</th>
              <th className="px-5 py-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guiasFiltradas.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-400 text-sm">
                  Nenhuma guia encontrada para este filtro.
                </td>
              </tr>
            )}
            {guiasFiltradas.map((g) => {
              const s = STATUS[g.status]
              return (
                <tr key={g.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-slate-500">{g.numeroGuia}</td>
                  <td className="px-5 py-4 font-medium text-slate-800">{g.paciente}</td>
                  <td className="px-5 py-4 text-slate-500 text-xs">
                    {g.tipo === 'CONSULTA' ? 'Consulta' : 'SP/SADT'}
                  </td>
                  <td className="px-5 py-4 text-slate-500">{g.data}</td>
                  <td className="px-5 py-4 text-right font-semibold text-slate-800">
                    {fmt(g.valor)}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-block px-2.5 py-1 rounded text-xs font-semibold ${s.cls}`}>
                      {s.label}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-3">
                      {/* Marcar como pronta — só rascunho */}
                      {g.status === 'rascunho' && (
                        <button
                          onClick={() => marcarPronta(g.id)}
                          className="flex items-center gap-1 text-xs text-emerald-600
                            hover:text-emerald-700 font-semibold transition"
                          title="Marcar como Pronta"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                          Marcar pronta
                        </button>
                      )}
                      {/* Editar — só rascunho e pronta */}
                      {['rascunho', 'pronta'].includes(g.status) && (
                        <button
                          className="flex items-center gap-1 text-xs text-slate-400
                            hover:text-blue-600 font-medium transition"
                          title="Editar guia"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Rodapé com total */}
        {guiasFiltradas.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
            <p className="text-xs text-slate-400">
              {guiasFiltradas.length} guia{guiasFiltradas.length !== 1 ? 's' : ''} exibida{guiasFiltradas.length !== 1 ? 's' : ''}
            </p>
            <p className="text-xs font-semibold text-slate-700">
              Total:{' '}
              <span className="text-slate-900">
                {fmt(guiasFiltradas.reduce((a, g) => a + g.valor, 0))}
              </span>
            </p>
          </div>
        )}
      </div>

    </div>
  )
}
