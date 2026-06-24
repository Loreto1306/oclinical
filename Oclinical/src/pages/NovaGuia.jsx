import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import GuiaForm from '../components/GuiaForm'

export default function NovaGuia() {
  const navigate = useNavigate()

  function handleSubmit(data) {
    console.log('📋 Dados da guia:', data)
    // TODO: POST /api/guias → navigate('/guias')
    alert(
      `Guia salva com sucesso! (mock)\nTipo: ${data.tipoGuia}\nStatus: ${data.status || 'pronta'}\n\nVeja o console para todos os dados.`
    )
  }

  return (
    <div className="min-h-full bg-gray-100">
      {/* Topo da página */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center gap-4 sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-800 leading-tight">Nova Guia</h1>
          <p className="text-xs text-gray-400">Prevent Senior · TISS 4.03.00</p>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-8 py-6">
        <GuiaForm onSubmit={handleSubmit} />
      </div>
    </div>
  )
}
