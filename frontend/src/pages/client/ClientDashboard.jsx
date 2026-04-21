import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'

const STATUS_BADGE = {
  pendiente:       'bg-yellow-50 text-yellow-700',
  confirmado:      'bg-blue-50 text-blue-700',
  en_preparacion:  'bg-purple-50 text-purple-700',
  enviado:         'bg-campo-50 text-campo-700',
  entregado:       'bg-green-50 text-green-700',
  cancelado:       'bg-red-50 text-red-700',
}

const STATUS_LABELS = {
  pendiente: 'Pendiente', confirmado: 'Confirmado', en_preparacion: 'En preparación',
  enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado',
}

export default function ClientDashboard() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-container py-10">
      <div className="mb-8">
        <p className="text-xs text-campo-600 uppercase tracking-widest mb-1">Mi cuenta</p>
        <h1 className="text-2xl font-semibold text-gray-900">{user?.name}</h1>
        <p className="text-sm text-gray-400">{user?.email}</p>
      </div>

      <h2 className="font-semibold text-gray-900 mb-6">Mis pedidos</h2>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🛒</p>
          <p className="text-gray-500 mb-6">Aún no has realizado pedidos</p>
          <Link to="/" className="btn-primary">Explorar productos</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(o => (
            <div key={o.id} className="bg-white border border-gray-100 rounded-sm p-5 flex gap-4">
              {o.image_url && (
                <img src={o.image_url} alt={o.product_name}
                  className="w-16 h-16 rounded-sm object-cover shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-gray-900">{o.product_name}</p>
                    <p className="text-sm text-gray-400 mt-0.5">
                      {o.quantity} {o.unit} · ${o.total_price?.toLocaleString('es-CO')}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(o.created_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`badge shrink-0 ${STATUS_BADGE[o.status] || 'bg-gray-50 text-gray-600'}`}>
                    {STATUS_LABELS[o.status] || o.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
