import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import Modal from '../Modal'
import { FormField, Input, Select, BtnPrimary, BtnSecondary } from '../FormField'

const OPERADORAS_MOCK = [
  { id: 1, nome: 'Prevent Senior', registro_ans: '390125' },
]

const PLANO_EMPTY = { operadora_id: '', numero_carteira: '', nome_plano: '', validade: '' }

export default function ModalPaciente({ paciente, onClose, onSalvar }) {
  const editando = !!paciente

  const [planos, setPlanos] = useState(paciente?.planos || [{ ...PLANO_EMPTY }])

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: paciente || {
      nome: '',
      cpf: '',
      data_nascimento: '',
      sexo: '',
      telefone: '',
    },
  })

  function addPlano() {
    setPlanos((p) => [...p, { ...PLANO_EMPTY }])
  }

  function removePlano(i) {
    setPlanos((p) => p.filter((_, idx) => idx !== i))
  }

  function updatePlano(i, campo, valor) {
    setPlanos((p) => p.map((pl, idx) => idx === i ? { ...pl, [campo]: valor } : pl))
  }

  function submit(data) {
    onSalvar({ ...data, planos, id: paciente?.id || Date.now() })
    onClose()
  }

  return (
    <Modal
      title={editando ? 'Editar Paciente' : 'Novo Paciente'}
      subtitle="Beneficiário e carteirinhas por operadora"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <BtnSecondary onClick={onClose}>Cancelar</BtnSecondary>
          <BtnPrimary onClick={handleSubmit(submit)}>
            {editando ? 'Salvar alterações' : 'Adicionar Paciente'}
          </BtnPrimary>
        </>
      }
    >
      <div className="space-y-6">

        {/* Dados pessoais */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Dados pessoais
          </p>
          <div className="space-y-4">

            <FormField label="Nome completo" required error={errors.nome?.message}>
              <Input
                {...register('nome', { required: 'Informe o nome do paciente' })}
                placeholder="Nome conforme carteirinha"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="CPF" error={errors.cpf?.message}>
                <Input
                  {...register('cpf')}
                  placeholder="000.000.000-00"
                  className="font-mono"
                />
              </FormField>

              <FormField label="Data de nascimento" error={errors.data_nascimento?.message}>
                <Input type="date" {...register('data_nascimento')} />
              </FormField>

              <FormField label="Sexo" error={errors.sexo?.message}>
                <Select {...register('sexo')}>
                  <option value="">Selecione…</option>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                </Select>
              </FormField>

              <FormField label="Telefone" error={errors.telefone?.message}>
                <Input
                  {...register('telefone')}
                  placeholder="(11) 99999-9999"
                  className="font-mono"
                />
              </FormField>
            </div>

          </div>
        </div>

        {/* Planos / Carteirinhas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Planos de saúde
            </p>
            <button
              type="button"
              onClick={addPlano}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-semibold"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Adicionar plano
            </button>
          </div>

          <div className="space-y-3">
            {planos.map((plano, i) => (
              <div
                key={i}
                className="border border-slate-200 rounded-md p-4 bg-slate-50 relative"
              >
                {planos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePlano(i)}
                    className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Operadora" required>
                    <Select
                      value={plano.operadora_id}
                      onChange={(e) => updatePlano(i, 'operadora_id', e.target.value)}
                    >
                      <option value="">Selecione…</option>
                      {OPERADORAS_MOCK.map((o) => (
                        <option key={o.id} value={o.id}>{o.nome}</option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField label="Nº Carteirinha" required hint="Conforme impresso no cartão">
                    <Input
                      value={plano.numero_carteira}
                      onChange={(e) => updatePlano(i, 'numero_carteira', e.target.value)}
                      placeholder="000000000000"
                      className="font-mono"
                    />
                  </FormField>

                  <FormField label="Nome do Plano">
                    <Input
                      value={plano.nome_plano}
                      onChange={(e) => updatePlano(i, 'nome_plano', e.target.value)}
                      placeholder="Ex: PS Senior Especial"
                    />
                  </FormField>

                  <FormField label="Validade">
                    <Input
                      type="date"
                      value={plano.validade}
                      onChange={(e) => updatePlano(i, 'validade', e.target.value)}
                    />
                  </FormField>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Modal>
  )
}
