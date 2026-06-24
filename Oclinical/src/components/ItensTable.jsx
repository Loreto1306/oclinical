import { useFieldArray } from 'react-hook-form'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function ItensTable({ control, register, watch }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'itens' })

  const itens = watch('itens') || []

  const total = itens.reduce((acc, item) => {
    const qty = parseFloat(item.quantidade) || 0
    const unit = parseFloat(String(item.valorUnitario || '').replace(',', '.')) || 0
    return acc + qty * unit
  }, 0)

  function addItem() {
    append({ codigoTUSS: '', descricao: '', dataExecucao: '', quantidade: '1', valorUnitario: '' })
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-3 py-2.5 text-left w-32">Cód. TUSS</th>
              <th className="px-3 py-2.5 text-left">Descrição</th>
              <th className="px-3 py-2.5 text-left w-32">Data Execução</th>
              <th className="px-3 py-2.5 text-left w-20">Qtd</th>
              <th className="px-3 py-2.5 text-left w-28">Vlr Unitário</th>
              <th className="px-3 py-2.5 text-left w-28">Total</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {fields.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400 text-xs">
                  Nenhum procedimento adicionado. Clique em "+ Procedimento" abaixo.
                </td>
              </tr>
            )}
            {fields.map((field, i) => {
              const qty = parseFloat(itens[i]?.quantidade) || 0
              const unit = parseFloat(String(itens[i]?.valorUnitario || '').replace(',', '.')) || 0
              const rowTotal = qty * unit
              return (
                <tr key={field.id} className="bg-white">
                  <td className="px-3 py-2">
                    <input
                      {...register(`itens.${i}.codigoTUSS`)}
                      placeholder="40301012"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      {...register(`itens.${i}.descricao`)}
                      placeholder="Psicoterapia individual"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      {...register(`itens.${i}.dataExecucao`)}
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min="1"
                      {...register(`itens.${i}.quantidade`)}
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      {...register(`itens.${i}.valorUnitario`)}
                      placeholder="0,00"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </td>
                  <td className="px-3 py-2 text-xs font-medium text-gray-700 text-right">
                    {rowTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="text-gray-300 hover:text-red-500 transition-colors"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-3">
        <button
          type="button"
          onClick={addItem}
          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <PlusIcon className="w-4 h-4" />
          Procedimento
        </button>
        <p className="text-sm text-gray-700">
          Total:{' '}
          <span className="font-bold text-gray-900">
            {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </p>
      </div>
    </div>
  )
}
