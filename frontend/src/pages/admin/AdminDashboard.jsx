import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import toast from 'react-hot-toast'

const STATUS_LABELS = {
  pendiente: 'Pendiente', confirmado: 'Confirmado', en_preparacion: 'En preparación',
  enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado',
}

const ROLE_BADGE = {
  admin:    'bg-red-50 text-red-700',
  producer: 'bg-campo-50 text-campo-700',
  client:   'bg-blue-50 text-blue-700',
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('stats')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [tab])

  const loadData = async () => {
    setLoading(true)
    try {
      if (tab === 'stats') {
        const { data } = await api.get('/admin/stats')
        setStats(data)
      } else if (tab === 'users') {
        const { data } = await api.get('/admin/users')
        setUsers(data)
      } else if (tab === 'products') {
        const { data } = await api.get('/admin/products')
        setProducts(data)
      } else if (tab === 'orders') {
        const { data } = await api.get('/admin/orders')
        setOrders(data)
      }
    } catch { toast.error('Error cargando datos') }
    setLoading(false)
  }

  const changeRole = async (userId, role) => {
    await api.put(`/admin/users/${userId}/role`, { role })
    toast.success('Rol actualizado')
    loadData()
  }

  const deleteUser = async (userId) => {
    if (!confirm('¿Eliminar este usuario?')) return
    await api.delete(`/admin/users/${userId}`)
    toast.success('Usuario eliminado')
    loadData()
  }

  const updateStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status`, { status })
    toast.success('Estado actualizado')
    loadData()
  }

  const tabs = [
    { id: 'stats', label: 'Resumen' },
    { id: 'users', label: 'Usuarios' },
    { id: 'products', label: 'Productos' },
    { id: 'orders', label: 'Pedidos' },
  ]

  return (
    <div className="page-container py-10">
      <div className="mb-8">
        <p className="text-xs text-campo-600 uppercase tracking-widest mb-1">Panel de control</p>
        <h1 className="text-2xl font-semibold text-gray-900">Administrador</h1>
        <p className="text-sm text-gray-400">{user?.email}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex gap-6">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={tab === t.id ? 'tab-active' : 'tab-inactive'}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" /></div>}

      {/* Stats */}
      {!loading && tab === 'stats' && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Pedidos totales', value: stats.total_orders, icon: '📦' },
            { label: 'Ingresos totales', value: `$${Math.round(stats.total_revenue)?.toLocaleString('es-CO')}`, icon: '💰' },
            { label: 'Usuarios', value: stats.total_users, icon: '👥' },
            { label: 'Productos activos', value: stats.total_products, icon: '🌿' },
          ].map(s => (
            <div key={s.label} className="card p-6 text-center">
              <p className="text-3xl mb-2">{s.icon}</p>
              <p className="text-2xl font-semibold text-campo-700">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Users */}
      {!loading && tab === 'users' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">ID</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Nombre</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Email</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Rol</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="py-3 text-gray-400">{u.id}</td>
                  <td className="py-3 font-medium">{u.name}</td>
                  <td className="py-3 text-gray-500">{u.email}</td>
                  <td className="py-3">
                    <span className={`badge ${ROLE_BADGE[u.role]}`}>{u.role}</span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <select
                        value={u.role}
                        onChange={e => changeRole(u.id, e.target.value)}
                        className="text-xs border border-gray-200 rounded px-2 py-1"
                      >
                        <option value="client">Cliente</option>
                        <option value="producer">Productor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button onClick={() => deleteUser(u.id)}
                        className="text-xs text-red-400 hover:text-red-600 px-2">
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Products */}
      {!loading && tab === 'products' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Producto</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Productor</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Precio</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Stock</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="py-3 font-medium">{p.name}</td>
                  <td className="py-3 text-gray-500">{p.producer_name}</td>
                  <td className="py-3">${p.price?.toLocaleString('es-CO')}/{p.unit}</td>
                  <td className="py-3">{p.stock} {p.unit}</td>
                  <td className="py-3">
                    <span className={`badge ${p.is_active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {p.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders */}
      {!loading && tab === 'orders' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">#</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Cliente</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Producto</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Total</th>
                <th className="pb-3 font-medium text-xs text-gray-400 uppercase tracking-wide">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="py-3 text-gray-400">#{o.id}</td>
                  <td className="py-3">
                    <p className="font-medium">{o.client_name}</p>
                    <p className="text-xs text-gray-400">{o.client_email}</p>
                  </td>
                  <td className="py-3">{o.product_name}</td>
                  <td className="py-3 font-medium">${o.total_price?.toLocaleString('es-CO')}</td>
                  <td className="py-3">
                    <select
                      value={o.status}
                      onChange={e => updateStatus(o.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded px-2 py-1"
                    >
                      {Object.entries(STATUS_LABELS).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
