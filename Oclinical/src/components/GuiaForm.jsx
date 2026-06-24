import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  ClipboardDocumentIcon,
  BeakerIcon,
} from '@heroicons/react/24/outline'
import ItensTable from './ItensTable'

// ── Dados mock (substituir por API futuramente) ───────────────────────────────
const OPERADORAS_MOCK = [
  { id: 1, nome: 'Prevent Senior', registro_ans: '390125' },
]
const PROFISSIONAIS_MOCK = [
  { id: 1, nome: 'Dr. Carlos Mendes', conselho: 'CRP', numero_conselho: '12345', cbos: '251510' },
  { id: 2, nome: 'Dra. Ana Lima',     conselho: 'CRP', numero_conselho: '67890', cbos: '251510' },
]
const PACIENTES_MOCK = [
  { id: 1, nome: 'Maria Oliveira', carteirinha: '000123456700' },
  { id: 2, nome: 'João Silva',     carteirinha: '000987654300' },
]
const TUSS_MOCK = [
  { codigo: '40301012', descricao: 'Psicoterapia individual' },
  { codigo: '40301039', descricao: 'Psicoterapia em grupo' },
  { codigo: '40301047', descricao: 'Psicoterapia familiar' },
  { codigo: '10101012', descricao: 'Consulta em consultório' },
]

// ── Primitivos de UI ──────────────────────────────────────────────────────────
function Field({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
      {error  && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

const inputBase =
  'w-full border border-slate-200 rounded-md px-3 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-300 bg-white ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition'

function Input({ className = '', ...props }) {
  return <input className={`${inputBase} ${className}`} {...props} />
}

function SelectField({ className = '', children, ...props }) {
  return (
    <select className={`${inputBase} ${className}`} {...props}>
      {children}
    </select>
  )
}

function ReadonlyInput({ value, placeholder, className = '' }) {
  return (
    <input
      readOnly
      value={value || ''}
      placeholder={placeholder || '—'}
      className={`${inputBase} bg-slate-50 text-slate-400 cursor-not-allowed font-mono ${className}`}
    />
  )
}

// Cartão de seção
function Section({ number, title, children }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-400 w-4 text-right">{number}</span>
        <div className="w-px h-4 bg-slate-200" />
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  )
}

// ── Formulário principal ──────────────────────────────────────────────────────
export default function GuiaForm({ onSubmit }) {
  const [tipoGuia, setTipoGuia] = useState('CONSULTA')

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      operadora_id:                '',
      numero_guia_prestador:       '2026000001',
      numero_autorizacao:          '',
      profissional_executante_id:  '',
      profissional_solicitante_id: '',
      paciente_id:                 '',
      numero_carteira:             '',
      atendimento_rn:              'N',
      data_atendimento:            '',
      carater:                     '1',
      local_atendimento:           '1',
      indicacao_acidente:          '9',
      // Consulta
      codigo_tuss_consulta:        '',
      tipo_consulta:               '1',
      valor_total_consulta:        '',
      // SP/SADT
      tipo_atendimento:            '3',
      indicacao_clinica:           '',
      itens:                       [],
    },
  })

  // Reage a seleções para preencher campos automáticos
  const executanteId = watch('profissional_executante_id')
  const pacienteId   = watch('paciente_id')

  const executante = PROFISSIONAIS_MOCK.find((p) => String(p.id) === String(executanteId))
  const paciente   = PACIENTES_MOCK.find((p) => String(p.id) === String(pacienteId))

  // Quando troca paciente, atualiza carteirinha automaticamente
  function onPacienteChange(e) {
    const p = PACIENTES_MOCK.find((x) => String(x.id) === e.target.value)
    setValue('numero_carteira', p ? p.carteirinha : '', { shouldValidate: true })
  }

  const isConsulta = tipoGuia === 'CONSULTA'

  function submit(data) {
    onSubmit?.({ ...data, tipoGuia })
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">

      {/* ── Toggle tipo ──────────────────────────────────── */}
      <div className="flex gap-1 p-1 bg-slate-200 rounded-lg w-fit mb-2">
        {[
          { value: 'CONSULTA', label: 'Guia de Consulta',       Icon: ClipboardDocumentIcon },
          { value: 'SPSADT',   label: 'Guia SP/SADT · Terapias', Icon: BeakerIcon },
        ].map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setTipoGuia(value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all
              ${tipoGuia === value
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── 1. Operadora & Prestador ─────────────────────── */}
      <Section number="1" title="Operadora & Prestador">
        <div className="grid grid-cols-2 gap-4">

          <Field label="Operadora" required error={errors.operadora_id?.message}>
            <SelectField {...register('operadora_id', { required: 'Selecione a operadora' })}>
              <option value="">Selecione…</option>
              {OPERADORAS_MOCK.map((o) => (
                <option key={o.id} value={o.id}>{o.nome}</option>
              ))}
            </SelectField>
          </Field>

          <Field label="Nº Guia Prestador" hint="Gerado automaticamente pelo sistema">
            <ReadonlyInput value={watch('numero_guia_prestador')} />
          </Field>

          <Field label="Profissional Executante" required error={errors.profissional_executante_id?.message}>
            <SelectField {...register('profissional_executante_id', { required: 'Selecione o executante' })}>
              <option value="">Selecione…</option>
              {PROFISSIONAIS_MOCK.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </SelectField>
          </Field>

          <Field label="CBOS" hint="Preenchido conforme profissional selecionado">
            <ReadonlyInput value={executante?.cbos} placeholder="Selecione o executante" />
          </Field>

          <Field label="Profissional Solicitante" hint="Deixe em branco para usar o executante">
            <SelectField {...register('profissional_solicitante_id')}>
              <option value="">Mesmo que o executante</option>
              {PROFISSIONAIS_MOCK.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </SelectField>
          </Field>

          <Field label="Nº Autorização" hint="Opcional — informe se houver">
            <Input
              {...register('numero_autorizacao')}
              placeholder="Ex: 123456789"
            />
          </Field>

        </div>
      </Section>

      {/* ── 2. Beneficiário ──────────────────────────────── */}
      <Section number="2" title="Beneficiário">
        <div className="grid grid-cols-2 gap-4">

          <Field label="Paciente" required error={errors.paciente_id?.message}>
            <SelectField
              {...register('paciente_id', { required: 'Selecione o paciente' })}
              onChange={(e) => {
                register('paciente_id').onChange(e)
                onPacienteChange(e)
              }}
            >
              <option value="">Buscar paciente…</option>
              {PACIENTES_MOCK.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </SelectField>
          </Field>

          <Field label="Nº Carteirinha" required error={errors.numero_carteira?.message}
            hint="Preenchido automaticamente ao selecionar o paciente">
            <Input
              {...register('numero_carteira', { required: 'Informe o nº da carteirinha' })}
              placeholder="000000000000"
              className="font-mono"
            />
          </Field>

          <Field label="Atendimento RN">
            <SelectField {...register('atendimento_rn')}>
              <option value="N">Não — atendimento normal</option>
              <option value="S">Sim — Recém-Nascido</option>
            </SelectField>
          </Field>

        </div>
      </Section>

      {/* ── 3. Datas & Caráter ───────────────────────────── */}
      <Section number="3" title="Datas & Caráter">
        <div className="grid grid-cols-2 gap-4">

          <Field label="Data do Atendimento" required error={errors.data_atendimento?.message}>
            <Input
              type="date"
              {...register('data_atendimento', { required: 'Informe a data do atendimento' })}
            />
          </Field>

          <Field label="Caráter do Atendimento">
            <SelectField {...register('carater')}>
              <option value="1">Eletivo</option>
              <option value="2">Urgência / Emergência</option>
            </SelectField>
          </Field>

          <Field label="Local de Atendimento">
            <SelectField {...register('local_atendimento')}>
              <option value="1">01 — Clínica / Consultório</option>
              <option value="2">02 — Ambulatório</option>
              <option value="3">03 — Domicílio</option>
              <option value="4">04 — Hospital</option>
              <option value="6">06 — Pronto-Socorro</option>
              <option value="8">08 — Unidade Básica de Saúde</option>
            </SelectField>
          </Field>

          <Field label="Indicação de Acidente">
            <SelectField {...register('indicacao_acidente')}>
              <option value="9">9 — Não é acidente (padrão)</option>
              <option value="0">0 — Acidente ou doença relacionada</option>
              <option value="1">1 — Acidente de trânsito</option>
              <option value="2">2 — Acidente de trabalho típico</option>
            </SelectField>
          </Field>

        </div>
      </Section>

      {/* ── 4a. Dados da Consulta ────────────────────────── */}
      {isConsulta && (
        <Section number="4" title="Dados da Consulta">
          <div className="grid grid-cols-3 gap-4">

            <Field label="Código TUSS" required error={errors.codigo_tuss_consulta?.message}
              className="col-span-2">
              <SelectField
                {...register('codigo_tuss_consulta', { required: 'Informe o código TUSS' })}
              >
                <option value="">Selecione o procedimento…</option>
                {TUSS_MOCK.map((t) => (
                  <option key={t.codigo} value={t.codigo}>
                    {t.codigo} — {t.descricao}
                  </option>
                ))}
              </SelectField>
            </Field>

            <Field label="Tipo de Consulta">
              <SelectField {...register('tipo_consulta')}>
                <option value="1">1ª Consulta</option>
                <option value="2">Retorno</option>
                <option value="3">Pré-operatório</option>
              </SelectField>
            </Field>

            <Field label="Valor Total (R$)" required error={errors.valor_total_consulta?.message}>
              <Input
                {...register('valor_total_consulta', { required: 'Informe o valor' })}
                placeholder="0,00"
                className="text-right font-mono"
              />
            </Field>

          </div>
        </Section>
      )}

      {/* ── 4b. Dados SP/SADT ────────────────────────────── */}
      {!isConsulta && (
        <Section number="4" title="Dados SP/SADT">
          <div className="grid grid-cols-2 gap-4 mb-6">

            <Field label="Tipo de Atendimento">
              <SelectField {...register('tipo_atendimento')}>
                <option value="1">01 — Consulta</option>
                <option value="2">02 — Exame</option>
                <option value="3">03 — Terapia</option>
                <option value="8">08 — Terapias de apoio</option>
              </SelectField>
            </Field>

            <Field label="Indicação Clínica / CID">
              <Input
                {...register('indicacao_clinica')}
                placeholder="Ex: F41.1 — Ansiedade generalizada"
              />
            </Field>

          </div>

          <div className="border-t border-gray-100 pt-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Procedimentos realizados
            </p>
            <ItensTable control={control} register={register} watch={watch} />
          </div>
        </Section>
      )}

      {/* ── Ações ────────────────────────────────────────── */}
      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-slate-400">
          Campos marcados com <span className="text-red-400">*</span> são obrigatórios
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSubmit((data) => onSubmit?.({ ...data, tipoGuia, status: 'rascunho' }))()}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50
              text-slate-700 text-sm font-medium rounded-md transition"
          >
            Salvar Rascunho
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800
              text-white text-sm font-semibold rounded-md transition shadow-sm
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Salvando…' : 'Salvar e Marcar como Pronta'}
          </button>
        </div>
      </div>

    </form>
  )
}
