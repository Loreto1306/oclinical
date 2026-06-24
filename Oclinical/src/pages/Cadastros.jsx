import { useState } from 'react'
import {
  BuildingOffice2Icon,
  UserGroupIcon,
  IdentificationIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'
import ModalOperadora    from '../components/cadastros/ModalOperadora'
import ModalProfissional from '../components/cadastros/ModalProfissional'
import ModalPaciente     from '../components/cadastros/ModalPaciente'

// ── Mocks iniciais ────────────────────────────────────────────────────────────
const INIT_OPERADORAS = [
  { id: 1, nome: 'Prevent Senior', registro_ans: '390125', codigo_prestador: '654321', versao_tiss: '4.03.00' },
]
const INIT_PROFISSIONAIS = [
  { id: 1, nome: 'Dr. Carlos Mendes', conselho: 'CRP', numero_conselho: '12345', uf_conselho: 'SP', cbos: '251510' },
  { id: 2, nome: 'Dra. Ana Lima',     conselho: 'CRP', numero_conselho: '67890', uf_conselho: 'SP', cbos: '251510' },
]
const INIT_PACIENTES = [
  { id: 1, nome: 'Maria Oliveira', cpf: '000.000.000-01', data_nascimento: '1990-05-12', planos: [{ operadora_id: 1, numero_carteira: '000123456700', nome_plano: 'PS Senior' }] },
  { id: 2, nome: 'João Silva',     cpf: '000.000.000-02', data_nascimento: '1985-08-30', planos: [{ operadora_id: 1, numero_carteira: '000987654300', nome_plano: 'PS Senior' }] },
]

// ── Utilitários visuais ───────────────────────────────────────────────────────
const TAB_CONFIG = [
  { key: 'operadoras',    label: 'Operadoras',    Icon: BuildingOffice2Icon },
  { key: 'profissionais', label: 'Profissionais', Icon: UserGroupIcon },
  { key: 'pacientes',     label: 'Pacientes',     Icon: IdentificationIcon },
]

function EmptyState({ label, onAdd }) {
  return (
    <div className="text-center py-12">
      <p className="text-sm text-slate-500">Nenhum(a) {label} cadastrado(a) ainda.</p>
      <button
        onClick={onAdd}
        className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-semibold"
      >
        Adicionar agora
      </button>
    </div>
  )
}

function ActionBtn({ onClick, icon: Icon, label, danger }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 text-xs font-medium transition
        ${danger
          ? 'text-slate-300 hover:text-red-500'
          : 'text-slate-400 hover:text-blue-600'}`}
      title={label}
    >
      <Icon className="w-4 h-4" />
    </button>
  )
}

// ── Sub-tabelas ───────────────────────────────────────────────────────────────
function TabelaOperadoras({ dados, onEdit, onDelete }) {
  if (!dados.length) return <EmptyState label="operadora" onAdd={() => onEdit(null)} />
  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
        <tr>
          <th className="px-5 py-3 text-left">Nome</th>
          <th className="px-5 py-3 text-left">Registro ANS</th>
          <th className="px-5 py-3 text-left">Cód. Prestador</th>
          <th className="px-5 py-3 text-left">Versão TISS</th>
          <th className="px-5 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {dados.map((o) => (
          <tr key={o.id} className="hover:bg-slate-50 transition-colors">
            <td className="px-5 py-3.5 font-medium text-slate-800">{o.nome}</td>
            <td className="px-5 py-3.5 font-mono text-slate-600">{o.registro_ans}</td>
            <td className="px-5 py-3.5 font-mono text-slate-600">{o.codigo_prestador || '—'}</td>
            <td className="px-5 py-3.5 text-slate-500">{o.versao_tiss}</td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-3">
                <ActionBtn icon={PencilSquareIcon} label="Editar" onClick={() => onEdit(o)} />
                <ActionBtn icon={TrashIcon} label="Excluir" danger onClick={() => onDelete(o.id)} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TabelaProfissionais({ dados, onEdit, onDelete }) {
  if (!dados.length) return <EmptyState label="profissional" onAdd={() => onEdit(null)} />
  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
        <tr>
          <th className="px-5 py-3 text-left">Nome</th>
          <th className="px-5 py-3 text-left">Conselho</th>
          <th className="px-5 py-3 text-left">Nº / UF</th>
          <th className="px-5 py-3 text-left">CBOS</th>
          <th className="px-5 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {dados.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
            <td className="px-5 py-3.5 font-medium text-slate-800">{p.nome}</td>
            <td className="px-5 py-3.5 text-slate-600">{p.conselho}</td>
            <td className="px-5 py-3.5 font-mono text-slate-600">{p.numero_conselho}/{p.uf_conselho}</td>
            <td className="px-5 py-3.5 font-mono text-slate-500">{p.cbos}</td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-3">
                <ActionBtn icon={PencilSquareIcon} label="Editar" onClick={() => onEdit(p)} />
                <ActionBtn icon={TrashIcon} label="Excluir" danger onClick={() => onDelete(p.id)} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TabelaPacientes({ dados, onEdit, onDelete }) {
  if (!dados.length) return <EmptyState label="paciente" onAdd={() => onEdit(null)} />
  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
        <tr>
          <th className="px-5 py-3 text-left">Nome</th>
          <th className="px-5 py-3 text-left">CPF</th>
          <th className="px-5 py-3 text-left">Nascimento</th>
          <th className="px-5 py-3 text-left">Planos</th>
          <th className="px-5 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {dados.map((p) => (
          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
            <td className="px-5 py-3.5 font-medium text-slate-800">{p.nome}</td>
            <td className="px-5 py-3.5 font-mono text-slate-600">{p.cpf || '—'}</td>
            <td className="px-5 py-3.5 text-slate-500">
              {p.data_nascimento
                ? new Date(p.data_nascimento).toLocaleDateString('pt-BR')
                : '—'}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex flex-wrap gap-1">
                {(p.planos || []).map((pl, i) => (
                  <span key={i} className="inline-block bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded font-mono">
                    {pl.numero_carteira}
                  </span>
                ))}
              </div>
            </td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-3">
                <ActionBtn icon={PencilSquareIcon} label="Editar" onClick={() => onEdit(p)} />
                <ActionBtn icon={TrashIcon} label="Excluir" danger onClick={() => onDelete(p.id)} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function Cadastros() {
  const [aba, setAba] = useState('operadoras')

  const [operadoras,    setOperadoras]    = useState(INIT_OPERADORAS)
  const [profissionais, setProfissionais] = useState(INIT_PROFISSIONAIS)
  const [pacientes,     setPacientes]     = useState(INIT_PACIENTES)

  const [modalOp,   setModalOp]   = useState(null) // null = fechado | false = novo | objeto = editar
  const [modalProf, setModalProf] = useState(null)
  const [modalPac,  setModalPac]  = useState(null)

  function abrirNovo() {
    if (aba === 'operadoras')    setModalOp(false)
    if (aba === 'profissionais') setModalProf(false)
    if (aba === 'pacientes')     setModalPac(false)
  }

  const LABELS = { operadoras: 'Operadora', profissionais: 'Profissional', pacientes: 'Paciente' }

  // Salvar / editar
  function salvarOperadora(data) {
    setOperadoras((prev) =>
      prev.find((x) => x.id === data.id) ? prev.map((x) => x.id === data.id ? data : x) : [...prev, data]
    )
  }
  function salvarProfissional(data) {
    setProfissionais((prev) =>
      prev.find((x) => x.id === data.id) ? prev.map((x) => x.id === data.id ? data : x) : [...prev, data]
    )
  }
  function salvarPaciente(data) {
    setPacientes((prev) =>
      prev.find((x) => x.id === data.id) ? prev.map((x) => x.id === data.id ? data : x) : [...prev, data]
    )
  }

  // Excluir
  function excluir(tipo, id) {
    if (!confirm('Confirmar exclusão?')) return
    if (tipo === 'operadoras')    setOperadoras((p) => p.filter((x) => x.id !== id))
    if (tipo === 'profissionais') setProfissionais((p) => p.filter((x) => x.id !== id))
    if (tipo === 'pacientes')     setPacientes((p) => p.filter((x) => x.id !== id))
  }

  const counts = {
    operadoras:    operadoras.length,
    profissionais: profissionais.length,
    pacientes:     pacientes.length,
  }

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Cadastros</h1>
          <p className="text-sm text-slate-500 mt-0.5">Operadoras, profissionais e pacientes</p>
        </div>
        <button
          onClick={abrirNovo}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
            text-white text-sm font-semibold px-4 py-2.5 rounded-md transition shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          Novo {LABELS[aba]}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-slate-200 mb-0">
        {TAB_CONFIG.map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => setAba(key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors
              ${aba === key
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold
              ${aba === key ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {/* Tabela */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-lg shadow-sm overflow-hidden">
        {aba === 'operadoras' && (
          <TabelaOperadoras
            dados={operadoras}
            onEdit={(o) => setModalOp(o || false)}
            onDelete={(id) => excluir('operadoras', id)}
          />
        )}
        {aba === 'profissionais' && (
          <TabelaProfissionais
            dados={profissionais}
            onEdit={(p) => setModalProf(p || false)}
            onDelete={(id) => excluir('profissionais', id)}
          />
        )}
        {aba === 'pacientes' && (
          <TabelaPacientes
            dados={pacientes}
            onEdit={(p) => setModalPac(p || false)}
            onDelete={(id) => excluir('pacientes', id)}
          />
        )}
      </div>

      {/* Modais */}
      {modalOp !== null && (
        <ModalOperadora
          operadora={modalOp || undefined}
          onClose={() => setModalOp(null)}
          onSalvar={salvarOperadora}
        />
      )}
      {modalProf !== null && (
        <ModalProfissional
          profissional={modalProf || undefined}
          onClose={() => setModalProf(null)}
          onSalvar={salvarProfissional}
        />
      )}
      {modalPac !== null && (
        <ModalPaciente
          paciente={modalPac || undefined}
          onClose={() => setModalPac(null)}
          onSalvar={salvarPaciente}
        />
      )}

    </div>
  )
}
