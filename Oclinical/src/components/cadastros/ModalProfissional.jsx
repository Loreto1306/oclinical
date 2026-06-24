import { useForm } from 'react-hook-form'
import Modal from '../Modal'
import { FormField, Input, Select, BtnPrimary, BtnSecondary } from '../FormField'

const CONSELHOS = ['CRP', 'CRM', 'CREFITO', 'CRFa', 'CRO', 'COREN', 'CFN', 'CRN']

// Mapa CBOS mais comuns em clínicas terapêuticas
const CBOS_MAP = {
  CRP:     [{ codigo: '251510', desc: 'Psicólogo clínico' }, { codigo: '251505', desc: 'Psicólogo geral' }],
  CRM:     [{ codigo: '225125', desc: 'Médico clínico geral' }, { codigo: '225265', desc: 'Médico psiquiatra' }],
  CREFITO: [{ codigo: '223605', desc: 'Fisioterapeuta geral' }, { codigo: '223625', desc: 'Fisioterapeuta neurológico' }],
  CRFa:    [{ codigo: '223905', desc: 'Fonoaudiólogo' }],
  CRO:     [{ codigo: '226305', desc: 'Cirurgião-dentista' }],
  COREN:   [{ codigo: '322205', desc: 'Enfermeiro' }],
  CFN:     [{ codigo: '223710', desc: 'Nutricionista' }],
  CRN:     [{ codigo: '223710', desc: 'Nutricionista' }],
}

export default function ModalProfissional({ profissional, onClose, onSalvar }) {
  const editando = !!profissional

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: profissional || {
      nome: '',
      conselho: 'CRP',
      numero_conselho: '',
      uf_conselho: '',
      cbos: '',
      cpf: '',
    },
  })

  const conselho = watch('conselho')
  const cbosList = CBOS_MAP[conselho] || []

  function onConselhoChange(e) {
    register('conselho').onChange(e)
    setValue('cbos', '')
  }

  function submit(data) {
    onSalvar({ ...data, id: profissional?.id || Date.now() })
    onClose()
  }

  return (
    <Modal
      title={editando ? 'Editar Profissional' : 'Novo Profissional'}
      subtitle="Executante ou solicitante de guias"
      onClose={onClose}
      size="md"
      footer={
        <>
          <BtnSecondary onClick={onClose}>Cancelar</BtnSecondary>
          <BtnPrimary onClick={handleSubmit(submit)}>
            {editando ? 'Salvar alterações' : 'Adicionar Profissional'}
          </BtnPrimary>
        </>
      }
    >
      <div className="space-y-4">

        <FormField label="Nome completo" required error={errors.nome?.message}>
          <Input
            {...register('nome', { required: 'Informe o nome do profissional' })}
            placeholder="Ex: Dr. Carlos Mendes"
          />
        </FormField>

        <FormField label="CPF" error={errors.cpf?.message}>
          <Input
            {...register('cpf')}
            placeholder="000.000.000-00"
            className="font-mono"
          />
        </FormField>

        <div className="grid grid-cols-3 gap-4">
          <FormField label="Conselho" required error={errors.conselho?.message}>
            <Select
              {...register('conselho', { required: true })}
              onChange={onConselhoChange}
            >
              {CONSELHOS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Nº do Conselho" required error={errors.numero_conselho?.message}>
            <Input
              {...register('numero_conselho', { required: 'Informe o nº do conselho' })}
              placeholder="Ex: 12345"
              className="font-mono"
            />
          </FormField>

          <FormField label="UF" required error={errors.uf_conselho?.message}>
            <Input
              {...register('uf_conselho', { required: 'Informe a UF' })}
              placeholder="SP"
              maxLength={2}
              className="uppercase"
            />
          </FormField>
        </div>

        <FormField
          label="CBOS"
          required
          error={errors.cbos?.message}
          hint="Código Brasileiro de Ocupações — preenchido automaticamente nas guias"
        >
          <Select {...register('cbos', { required: 'Selecione o CBOS' })}>
            <option value="">Selecione…</option>
            {cbosList.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.codigo} — {c.desc}
              </option>
            ))}
            <option value="outro">Outro (digitar manualmente)</option>
          </Select>
        </FormField>

        {watch('cbos') === 'outro' && (
          <FormField label="CBOS manual" required>
            <Input
              {...register('cbos_manual')}
              placeholder="Ex: 251510"
              className="font-mono"
            />
          </FormField>
        )}

      </div>
    </Modal>
  )
}
