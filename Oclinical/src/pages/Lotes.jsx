import { useState } from 'react'
import {
  PlusIcon,
  FolderArrowDownIcon,
  CheckCircleIcon,
  XMarkIcon,
  DocumentCheckIcon,
  ArrowDownTrayIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline'
import ModalXML from '../components/lotes/ModalXML'

// ── Mock data ─────────────────────────────────────────────────────────────────
const OPERADORAS_MOCK = [
  { id: 1, nome: 'Prevent Senior', registro_ans: '390125' },
]

const GUIAS_PRONTAS_MOCK = [
  { id: 1,  numeroGuia: '2026000001', paciente: 'Maria Oliveira', tipo: 'CONSULTA', data: '20/06/2026', valor: 150.00,  operadora_id: 1 },
  { id: 2,  numeroGuia: '2026000002', paciente: 'João Silva',     tipo: 'SPSADT',   data: '21/06/2026', valor: 320.00,  operadora_id: 1 },
  { id: 3,  numeroGuia: '2026000003', paciente: 'Ana Souza',      tipo: 'CONSULTA', data: '21/06/2026', valor: 150.00,  operadora_id: 1 },
  { id: 4,  numeroGuia: '2026000004', paciente: 'Carlos Lima',    tipo: 'SPSADT',   data: '22/06/2026', valor: 480.00,  operadora_id: 1 },
  { id: 5,  numeroGuia: '2026000005', paciente: 'Beatriz Costa',  tipo: 'CONSULTA', data: '22/06/2026', valor: 150.00,  operadora_id: 1 },
]

const LOTES_MOCK = [
  {
    id: 1,
    numero: 'L2026001',
    operadora: 'Prevent Senior',
    total_guias: 3,
    valor_total: 620.00,
    status: 'fechado',
    criado_em: '18/06/2026',
    xml_gerado: false,
  },
  {
    id: 2,
    numero: 'L2026002',
    operadora: 'Prevent Senior',
    total_guias: 5,
    valor_total: 1250.00,
    status: 'enviado',
    criado_em: '10/06/2026',
    xml_gerado: true,
  },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_LOTE = {
  aberto:      { label: 'Aberto',      cls: 'bg-blue-50 text-blue-700' },
  fechado:     { label: 'Fechado',     cls: 'bg-amber-50 text-amber-700' },
  enviado:     { label: 'Enviado',     cls: 'bg-emerald-50 text-emerald-700' },
  processado:  { label: 'Processado',  cls: 'bg-slate-100 text-slate-600' },
}

function fmt(val) {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// ── Modal: Novo Lote ──────────────────────────────────────────────────────────
function ModalNovoLote({ onClose, onCriar }) {
  const [operadoraId, setOperadoraId]   = useState('')
  const [selecionadas, setSelecionadas] = useState([])

  const guiasFiltradas = GUIAS_PRONTAS_MOCK.filter(
    (g) => String(g.operadora_id) === String(operadoraId)
  )

  const totalSelecionado = selecionadas.reduce((acc, id) => {
    const g = GUIAS_PRONTAS_MOCK.find((x) => x.id === id)
    return acc + (g?.valor || 0)
  }, 0)

  function toggle(id) {
    setSelecionadas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function toggleTodas() {
    if (selecionadas.length === guiasFiltradas.length) setSelecionadas([])
    else setSelecionadas(guiasFiltradas.map((g) => g.id))
  }

  function handleCriar() {
    if (!operadoraId || selecionadas.length === 0) return
    onCriar({ operadoraId, selecionadas, totalSelecionado })
    onClose()
  }

  const limite = selecionadas.length >= 100

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">

        {/* Header modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Novo Lote</h2>
            <p className="text-xs text-slate-500 mt-0.5">Selecione a operadora e as guias a incluir</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo modal */}
        <div className="px-6 py-5 space-y-5">

          {/* Operadora */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Operadora <span className="text-red-400">*</span>
            </label>
            <select
              value={operadoraId}
              onChange={(e) => { setOperadoraId(e.target.value); setSelecionadas([]) }}
              className="w-full border border-slate-200 rounded-md px-3 py-2.5 text-sm
                text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecione a operadora…</option>
              {OPERADORAS_MOCK.map((o) => (
                <option key={o.id} value={o.id}>{o.nome} · ANS {o.registro_ans}</option>
              ))}
            </select>
            {operadoraId && (
              <p className="text-xs text-slate-400 mt-1">
                O XML gerado será enviado exclusivamente para esta operadora.
              </p>
            )}
          </div>

          {/* Lista de guias */}
          {operadoraId && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Guias disponíveis — status: pronta
                </label>
                <button
                  type="button"
                  onClick={toggleTodas}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  {selecionadas.length === guiasFiltradas.length ? 'Desmarcar todas' : 'Selecionar todas'}
                </button>
              </div>

              {guiasFiltradas.length === 0 ? (
                <div className="border border-slate-200 rounded-md p-6 text-center text-slate-400 text-sm">
                  Nenhuma guia com status <strong>pronta</strong> para esta operadora.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
                      <tr>
                        <th className="w-10 px-4 py-2.5">
                          <input
                            type="checkbox"
                            checked={selecionadas.length === guiasFiltradas.length && guiasFiltradas.length > 0}
                            onChange={toggleTodas}
                            className="rounded border-slate-300"
                          />
                        </th>
                        <th className="px-4 py-2.5 text-left">Nº Guia</th>
                        <th className="px-4 py-2.5 text-left">Paciente</th>
                        <th className="px-4 py-2.5 text-left">Tipo</th>
                        <th className="px-4 py-2.5 text-left">Data</th>
                        <th className="px-4 py-2.5 text-right">Valor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {guiasFiltradas.map((g) => {
                        const checked = selecionadas.includes(g.id)
                        return (
                          <tr
                            key={g.id}
                            onClick={() => toggle(g.id)}
                            className={`cursor-pointer transition-colors
                              ${checked ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                          >
                            <td className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggle(g.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="rounded border-slate-300"
                              />
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600">{g.numeroGuia}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{g.paciente}</td>
                            <td className="px-4 py-3 text-slate-500 text-xs">{g.tipo === 'CONSULTA' ? 'Consulta' : 'SP/SADT'}</td>
                            <td className="px-4 py-3 text-slate-500 text-xs">{g.data}</td>
                            <td className="px-4 py-3 text-right font-semibold text-slate-700">{fmt(g.valor)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Resumo seleção */}
              {selecionadas.length > 0 && (
                <div className={`mt-3 flex items-center justify-between rounded-md px-4 py-2.5 text-sm
                  ${limite ? 'bg-red-50 border border-red-200' : 'bg-slate-50 border border-slate-200'}`}>
                  <span className={limite ? 'text-red-600 font-medium' : 'text-slate-600'}>
                    {selecionadas.length} guia{selecionadas.length > 1 ? 's' : ''} selecionada{selecionadas.length > 1 ? 's' : ''}
                    {limite && ' — limite de 100 atingido'}
                  </span>
                  <span className="font-bold text-slate-800">{fmt(totalSelecionado)}</span>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer modal */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleCriar}
            disabled={!operadoraId || selecionadas.length === 0}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
              rounded-md transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Fechar Lote ({selecionadas.length})
          </button>
        </div>

      </div>
    </div>
  )
}

// ── Card de Lote ──────────────────────────────────────────────────────────────
function LoteCard({ lote, onGerarXML, onMarcarEnviado }) {
  const [aberto, setAberto] = useState(false)
  const s = STATUS_LOTE[lote.status]

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">

      {/* Header do card */}
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={() => setAberto((v) => !v)}
      >
        <div className="flex items-center gap-4">
          <FolderArrowDownIcon className="w-5 h-5 text-slate-400 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-800 font-mono">{lote.numero}</span>
              <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${s.cls}`}>
                {s.label}
              </span>
              {lote.xml_gerado && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <CheckCircleIcon className="w-3.5 h-3.5" /> XML gerado
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {lote.operadora} · {lote.total_guias} guia{lote.total_guias > 1 ? 's' : ''} · Criado em {lote.criado_em}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <span className="text-base font-bold text-slate-900">{fmt(lote.valor_total)}</span>
          {aberto
            ? <ChevronUpIcon className="w-4 h-4 text-slate-400" />
            : <ChevronDownIcon className="w-4 h-4 text-slate-400" />
          }
        </div>
      </div>

      {/* Painel expandido com ações */}
      {aberto && (
        <div className="border-t border-slate-100 px-5 py-4 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Ações do lote</p>
          <div className="flex flex-wrap gap-2">

            {/* Gerar XML */}
            {!lote.xml_gerado && lote.status === 'fechado' && (
              <button
                onClick={() => onGerarXML(lote)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700
                  text-white text-xs font-semibold rounded-md transition shadow-sm"
              >
                <DocumentCheckIcon className="w-4 h-4" />
                Gerar XML
              </button>
            )}

            {/* Ver / Download XML */}
            {lote.xml_gerado && (
              <button
                onClick={() => onGerarXML(lote)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700
                  text-white text-xs font-semibold rounded-md transition shadow-sm"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                Ver / Download XML
              </button>
            )}

            {/* Marcar como enviado */}
            {lote.status === 'fechado' && lote.xml_gerado && (
              <button
                onClick={() => onMarcarEnviado(lote.id)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200
                  hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-md transition"
              >
                <CheckCircleIcon className="w-4 h-4 text-slate-500" />
                Marcar como Enviado
              </button>
            )}

          </div>

          {/* Instrução de envio manual */}
          {lote.xml_gerado && (
            <p className="text-xs text-slate-400 mt-4 border-t border-slate-200 pt-3">
              Após o download, acesse o{' '}
              <a
                href="https://preventweb.preventsenior.com.br"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                PreventWeb
              </a>{' '}
              e faça o upload manual do arquivo <span className="font-mono">.xml</span>.
            </p>
          )}
        </div>
      )}

    </div>
  )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function Lotes() {
  const [modal,    setModal]    = useState(false)
  const [lotes,    setLotes]    = useState(LOTES_MOCK)
  const [modalXML, setModalXML] = useState(null) // lote selecionado para ver XML

  function handleGerarXML(lote) {
    // Marca XML como gerado (mock) e abre o modal
    setLotes((prev) => prev.map((l) => l.id === lote.id ? { ...l, xml_gerado: true } : l))
    setModalXML({ ...lote, xml_gerado: true })
  }

  function handleMarcarEnviado(id) {
    setLotes((prev) => prev.map((l) => l.id === id ? { ...l, status: 'enviado' } : l))
  }

  function handleCriarLote({ operadoraId, selecionadas, totalSelecionado }) {
    const operadora = OPERADORAS_MOCK.find((o) => String(o.id) === String(operadoraId))
    const novo = {
      id:          lotes.length + 1,
      numero:      `L2026${String(lotes.length + 1).padStart(3, '0')}`,
      operadora:   operadora?.nome || '—',
      total_guias: selecionadas.length,
      valor_total: totalSelecionado,
      status:      'fechado',
      criado_em:   new Date().toLocaleDateString('pt-BR'),
      xml_gerado:  false,
    }
    setLotes((prev) => [novo, ...prev])
  }

  const totalGuiasProntas = GUIAS_PRONTAS_MOCK.length

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lotes</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Agrupamento de guias e geração de XML para envio à operadora
          </p>
        </div>
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
            text-white text-sm font-semibold px-4 py-2.5 rounded-md transition shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          Novo Lote
        </button>
      </div>

      {/* Regra ANS */}
      <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3 mb-6 flex items-start gap-3">
        <DocumentCheckIcon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
        <p className="text-xs text-slate-500 leading-relaxed">
          <strong className="text-slate-700">Regra ANS:</strong> cada lote pertence a <strong>uma única operadora</strong> e pode conter até <strong>100 guias</strong>.
          O XML gerado inclui o hash MD5 no epílogo e é validado contra o XSD oficial (TISS 4.03.00).
          {totalGuiasProntas > 0 && (
            <> · <span className="text-blue-600 font-medium">{totalGuiasProntas} guia{totalGuiasProntas > 1 ? 's' : ''} disponíve{totalGuiasProntas > 1 ? 'is' : 'l'} para lotear.</span></>
          )}
        </p>
      </div>

      {/* Lista de lotes */}
      {lotes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <FolderArrowDownIcon className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Nenhum lote criado ainda.</p>
          <p className="text-xs text-slate-400 mt-1">
            Lance guias, marque-as como <strong>Pronta</strong> e crie o primeiro lote.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lotes.map((lote) => (
            <LoteCard
              key={lote.id}
              lote={lote}
              onGerarXML={handleGerarXML}
              onMarcarEnviado={handleMarcarEnviado}
            />
          ))}
        </div>
      )}

      {/* Modal Novo Lote */}
      {modal && (
        <ModalNovoLote
          onClose={() => setModal(false)}
          onCriar={handleCriarLote}
        />
      )}

      {/* Modal XML */}
      {modalXML && (
        <ModalXML
          lote={modalXML}
          onClose={() => setModalXML(null)}
          onConfirmarDownload={() => {
            alert('Download iniciado! (conectar ao backend para arquivo real)')
          }}
        />
      )}

    </div>
  )
}
