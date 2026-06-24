import { useState } from 'react'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowDownTrayIcon,
  ClipboardDocumentIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline'
import Modal from '../Modal'
import { BtnPrimary, BtnSecondary } from '../FormField'

// XML de exemplo simulando o retorno do gerador Python
const XML_MOCK = `<?xml version="1.0" encoding="UTF-8"?>
<ans:mensagemTISS xmlns:ans="http://www.ans.gov.br/padroes/tiss/schemas"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <ans:cabecalho>
    <ans:identificacaoTransacao>
      <ans:tipoTransacao>ENVIO_LOTE_GUIAS</ans:tipoTransacao>
      <ans:sequencialTransacao>1</ans:sequencialTransacao>
      <ans:dataRegistroTransacao>2026-06-23</ans:dataRegistroTransacao>
      <ans:horaRegistroTransacao>17:00:00</ans:horaRegistroTransacao>
    </ans:identificacaoTransacao>
    <ans:origem>
      <ans:identificacaoPrestador>
        <ans:codigoPrestadorNaOperadora>654321</ans:codigoPrestadorNaOperadora>
      </ans:identificacaoPrestador>
    </ans:origem>
    <ans:destino>
      <ans:registroANS>390125</ans:registroANS>
    </ans:destino>
    <ans:versaoPadrao>4.03.00</ans:versaoPadrao>
  </ans:cabecalho>
  <ans:prestadorParaOperadora>
    <ans:loteGuias>
      <ans:numeroLote>3</ans:numeroLote>
      <ans:guiasTISS>
        <ans:guiaConsulta>
          <!-- guias omitidas para brevidade do preview -->
        </ans:guiaConsulta>
      </ans:guiasTISS>
      <ans:resumoLote>
        <ans:quantidadeGuiasTISS>2</ans:quantidadeGuiasTISS>
        <ans:valorApresentado>470.00</ans:valorApresentado>
      </ans:resumoLote>
    </ans:loteGuias>
  </ans:prestadorParaOperadora>
  <ans:epilogo>
    <ans:hash>a3f2c1d9e8b0714f5c6a2e3d4f1b9c87</ans:hash>
  </ans:epilogo>
</ans:mensagemTISS>`

/**
 * Props:
 *  lote              — objeto do lote
 *  resultado         — { valido, hash, xml_str, erros[], avisos[] }
 *                      Quando não informado (mock) assume válido
 *  onClose           — fecha o modal
 *  onConfirmarDownload — callback após download confirmado
 */
export default function ModalXML({ lote, resultado, onClose, onConfirmarDownload }) {
  const [copiado, setCopiado] = useState(false)

  // Se backend ainda não está conectado, usa mock válido
  const r = resultado ?? {
    valido:    true,
    hash:      'a3f2c1d9e8b0714f5c6a2e3d4f1b9c87',
    xml_str:   XML_MOCK,
    erros:     [],
    avisos:    [],
  }

  function copiarHash() {
    navigator.clipboard.writeText(r.hash)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  function fmt(v) {
    return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  return (
    <Modal
      title={r.valido ? 'XML Gerado e Validado' : 'Erro na Geração do XML'}
      subtitle={`Lote ${lote?.numero} · Prevent Senior · TISS 4.03.00`}
      onClose={onClose}
      size="xl"
      footer={
        <>
          <BtnSecondary onClick={onClose}>Fechar</BtnSecondary>

          {/* Download só aparece se válido */}
          {r.valido ? (
            <BtnPrimary onClick={() => { onConfirmarDownload?.(); onClose() }}>
              <span className="flex items-center gap-2">
                <ArrowDownTrayIcon className="w-4 h-4" />
                Download XML
              </span>
            </BtnPrimary>
          ) : (
            <span className="text-xs text-red-500 font-medium flex items-center gap-1.5">
              <XCircleIcon className="w-4 h-4" />
              Download indisponível — corrija os erros
            </span>
          )}
        </>
      }
    >
      <div className="space-y-5">

        {/* ── Banner de status ─────────────────────────────────── */}
        <div className={`flex items-start gap-3 rounded-md px-4 py-3.5 border
          ${r.valido ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}
        >
          {r.valido
            ? <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            : <ExclamationTriangleIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          }
          <div>
            <p className={`text-sm font-semibold
              ${r.valido ? 'text-emerald-800' : 'text-red-700'}`}>
              {r.valido
                ? 'Validação XSD aprovada — TISS 4.03.00 em conformidade com schema ANS'
                : 'Validação XSD reprovada — o XML não pode ser enviado'}
            </p>
            <p className={`text-xs mt-0.5
              ${r.valido ? 'text-emerald-600' : 'text-red-500'}`}>
              {r.valido
                ? 'Hash MD5 calculado e inserido no epílogo. Pronto para upload no PreventWeb.'
                : `${r.erros.length} erro(s) encontrado(s). Corrija os dados das guias e gere novamente.`}
            </p>
          </div>
        </div>

        {/* ── Erros XSD (só quando inválido) ──────────────────── */}
        {!r.valido && r.erros.length > 0 && (
          <div className="border border-red-200 rounded-md overflow-hidden">
            <div className="bg-red-50 px-4 py-2 border-b border-red-200">
              <p className="text-xs font-semibold text-red-700 uppercase tracking-wide">
                Erros de validação XSD
              </p>
            </div>
            <ul className="divide-y divide-red-100">
              {r.erros.map((erro, i) => (
                <li key={i} className="px-4 py-2.5 flex items-start gap-2">
                  <XCircleIcon className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-red-700 font-mono">{erro}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Resumo do lote ───────────────────────────────────── */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Guias no lote', value: lote?.total_guias ?? '—' },
            { label: 'Valor total',   value: lote?.valor_total ? fmt(lote.valor_total) : '—' },
            { label: 'Operadora',     value: lote?.operadora ?? 'Prevent Senior' },
            { label: 'Versão TISS',   value: '4.03.00' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2.5">
              <p className="text-xs text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        {/* ── Hash MD5 (só quando válido) ──────────────────────── */}
        {r.valido && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Hash MD5 — epílogo do XML
            </p>
            <div className="flex items-center gap-3 bg-slate-900 rounded-md px-4 py-3">
              <span className="font-mono text-sm text-emerald-400 flex-1 select-all break-all">
                {r.hash}
              </span>
              <button
                onClick={copiarHash}
                className="text-slate-400 hover:text-white transition shrink-0 flex items-center gap-1.5 text-xs"
                title="Copiar hash"
              >
                <ClipboardDocumentIcon className="w-4 h-4" />
                {copiado ? <span className="text-emerald-400">Copiado!</span> : 'Copiar'}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Calculado sobre o conteúdo de <span className="font-mono">&lt;prestadorParaOperadora&gt;</span> — inserido automaticamente no epílogo do XML.
            </p>
          </div>
        )}

        {/* ── Preview XML ──────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Preview do XML
          </p>
          <pre className="bg-slate-900 rounded-md p-4 text-xs text-slate-300 font-mono
            overflow-x-auto overflow-y-auto max-h-60 leading-relaxed">
            {r.xml_str || XML_MOCK}
          </pre>
        </div>

        {/* ── Próximo passo (só válido) ────────────────────────── */}
        {r.valido && (
          <div className="bg-blue-50 border border-blue-100 rounded-md px-4 py-3
            text-xs text-blue-700 leading-relaxed">
            <strong>Próximo passo:</strong> faça o download e acesse o{' '}
            <a
              href="https://preventweb.preventsenior.com.br"
              target="_blank"
              rel="noreferrer"
              className="underline font-semibold"
            >
              PreventWeb
            </a>{' '}
            para upload manual. Após confirmação da operadora, marque o lote como{' '}
            <strong>Enviado</strong>.
          </div>
        )}

      </div>
    </Modal>
  )
}
