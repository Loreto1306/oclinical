import { useForm } from 'react-hook-form'
import Modal from '../Modal'
import { FormField, Input, Select, BtnPrimary, BtnSecondary } from '../FormField'

const VERSOES_TISS = ['4.03.00', '4.01.00']

export default function ModalOperadora({ operadora, onClose, onSalvar }) {
  const editando = !!operadora

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: operadora || {
      nome: '',
      registro_ans: '',
      codigo_prestador: '',
      versao_tiss: '4.03.00',
      cnpj: '',
    },
  })

  function submit(data) {
    onSalvar({ ...data, id: operadora?.id || Date.now() })
    onClose()
  }

  return (
    <Modal
      title={editando ? 'Editar Operadora' : 'Nova Operadora'}
      subtitle="Operadora de saúde vinculada à clínica"
      onClose={onClose}
      size="md"
      footer={
        <>
          <BtnSecondary onClick={onClose}>Cancelar</BtnSecondary>
          <BtnPrimary onClick={handleSubmit(submit)}>
            {editando ? 'Salvar alterações' : 'Adicionar Operadora'}
          </BtnPrimary>
        </>
      }
    >
      <div className="space-y-4">

        <FormField label="Nome da Operadora" required error={errors.nome?.message}>
          <Input
            {...register('nome', { required: 'Informe o nome da operadora' })}
            placeholder="Ex: Prevent Senior"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Registro ANS" required error={errors.registro_ans?.message}
            hint="6 dígitos — ex: 390125">
            <Input
              {...register('registro_ans', {
                required: 'Informe o registro ANS',
                pattern: { value: /^\d{6}$/, message: 'Deve ter 6 dígitos' },
              })}
              placeholder="390125"
              className="font-mono"
              maxLength={6}
            />
          </FormField>

          <FormField label="CNPJ da Operadora" error={errors.cnpj?.message}>
            <Input
              {...register('cnpj')}
              placeholder="00.000.000/0000-00"
              className="font-mono"
            />
          </FormField>
        </div>

        <FormField
          label="Código Prestador na Operadora"
          hint="Código atribuído pela operadora à sua clínica (usado no campo <origem> do XML)"
          error={errors.codigo_prestador?.message}
        >
          <Input
            {...register('codigo_prestador')}
            placeholder="Ex: 123456 (deixe vazio para usar CNPJ da clínica)"
            className="font-mono"
          />
        </FormField>

        <FormField label="Versão TISS" required error={errors.versao_tiss?.message}>
          <Select {...register('versao_tiss', { required: true })}>
            {VERSOES_TISS.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </Select>
        </FormField>

        <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs text-slate-500 leading-relaxed">
          O <span className="font-mono text-slate-700">registroANS</span> é inserido automaticamente
          no campo <span className="font-mono text-slate-700">&lt;destino&gt;</span> de todos os XMLs
          gerados para esta operadora.
        </div>

      </div>
    </Modal>
  )
}
