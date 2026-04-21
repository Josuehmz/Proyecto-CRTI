import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'

const TIP_CONFIG = {
  almacenamiento: { label: 'Almacenamiento', icon: '📦', color: 'bg-blue-50 text-blue-700 border-blue-100' },
  cocina:        { label: 'Cocina',          icon: '🍳', color: 'bg-orange-50 text-orange-700 border-orange-100' },
  salud:         { label: 'Salud',           icon: '💚', color: 'bg-green-50 text-green-700 border-green-100' },
}

export default function ProductTips() {
  const { id } = useParams()
  const [tips, setTips] = useState([])
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('todos')

  useEffect(() => {
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/tips/product/${id}`),
    ]).then(([p, t]) => {
      setProduct(p.data)
      setTips(t.data)
    }).finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const filtered = filter === 'todos' ? tips : tips.filter(t => t.tip_type === filter)
  const tipTypes = ['todos', ...new Set(tips.map(t => t.tip_type))]

  return (
    <div className="page-container py-10">
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-campo-600">Productos</Link>
        <span>/</span>
        <Link to={`/producto/${id}`} className="hover:text-campo-600">{product?.name}</Link>
        <span>/</span>
        <span className="text-gray-700">Consejos</span>
      </nav>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex gap-1">
          {[
            { label: 'Información', path: `/producto/${id}` },
            { label: 'Recetas', path: `/producto/${id}/recetas` },
            { label: 'Consejos', path: `/producto/${id}/consejos` },
            { label: 'Historia', path: `/producto/${id}/historia` },
          ].map(tab => {
            const isActive = tab.label === 'Consejos'
            return (
              <Link key={tab.label} to={tab.path}
                className={isActive ? 'tab-active' : 'tab-inactive'}
                style={{ paddingLeft: '1rem', paddingRight: '1rem' }}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-8">
        {product?.image_url && (
          <img src={product.image_url} alt={product.name} className="w-10 h-10 rounded-full object-cover" />
        )}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Consejos: {product?.name}</h1>
          <p className="text-sm text-gray-400">Almacenamiento, salud y cocina — exclusivo para este producto</p>
        </div>
      </div>

      {/* Filtros */}
      {tipTypes.length > 1 && (
        <div className="flex gap-2 mb-8 flex-wrap">
          {tipTypes.map(type => {
            const cfg = TIP_CONFIG[type] || { label: type, icon: '💡' }
            return (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-2 text-sm rounded-full border transition-colors ${
                  filter === type
                    ? 'bg-campo-700 text-white border-campo-700'
                    : 'border-gray-200 text-gray-600 hover:border-campo-300'
                }`}
              >
                {type === 'todos' ? '✨ Todos' : `${cfg.icon} ${cfg.label}`}
              </button>
            )
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">💡</p>
          <p className="text-gray-500">No hay consejos disponibles</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(tip => {
            const cfg = TIP_CONFIG[tip.tip_type] || { label: tip.tip_type, icon: '💡', color: 'bg-gray-50 text-gray-600 border-gray-100' }
            return (
              <div key={tip.id} className={`rounded-sm border p-5 ${cfg.color}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{cfg.icon}</span>
                  <span className="text-xs font-semibold uppercase tracking-wide">{cfg.label}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">{tip.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{tip.content}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
