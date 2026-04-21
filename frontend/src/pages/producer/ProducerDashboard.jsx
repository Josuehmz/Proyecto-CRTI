import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import toast from 'react-hot-toast'

const STATUS_LABELS = {
  pendiente: 'Pendiente', confirmado: 'Confirmado', en_preparacion: 'En preparación',
  enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado',
}

const EMPTY_PRODUCT = { name: '', description: '', price: '', stock: '', unit: 'kg', harvest_date: '', origin_region: '', category: 'fruta', image_url: '' }

export default function ProducerDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [profileForm, setProfileForm] = useState({ farm_name: '', location: '', region: '', bio: '', founded_year: '', photo_url: '' })

  useEffect(() => { loadData() }, [tab])

  const loadData = async () => {
    setLoading(true)
    try {
      if (tab === 'products') {
        const { data } = await api.get('/products', { params: { producer_id: user.id } })
        setProducts(data)
      } else if (tab === 'orders') {
        const { data } = await api.get('/orders/producer/received')
        setOrders(data)
      } else if (tab === 'profile') {
        const { data } = await api.get(`/farmers/${user.id}`)
        setProfile(data)
        setProfileForm({
          farm_name: data.farm_name || '',
          location: data.location || '',
          region: data.region || '',
          bio: data.bio || '',
          founded_year: data.founded_year || '',
          photo_url: data.photo_url || '',
        })
      }
    } catch {}
    setLoading(false)
  }

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const handleProfileChange = e => setProfileForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const saveProduct = async e => {
    e.preventDefault()
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseFloat(form.stock) }
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload)
        toast.success('Producto actualizado')
      } else {
        await api.post('/products', payload)
        toast.success('Producto publicado')
      }
      setShowForm(false)
      setEditingProduct(null)
      setForm(EMPTY_PRODUCT)
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error guardando producto')
    }
  }

  const deleteProduct = async id => {
    if (!confirm('¿Eliminar este producto?')) return
    await api.delete(`/products/${id}`)
    toast.success('Producto eliminado')
    loadData()
  }

  const startEdit = p => {
    setEditingProduct(p)
    setForm({ name: p.name, description: p.description, price: p.price, stock: p.stock, unit: p.unit, harvest_date: p.harvest_date || '', origin_region: p.origin_region, category: p.category, image_url: p.image_url || '' })
    setShowForm(true)
  }

  const saveProfile = async e => {
    e.preventDefault()
    try {
      await api.put('/farmers/me/profile', { ...profileForm, founded_year: profileForm.founded_year ? parseInt(profileForm.founded_year) : null })
      toast.success('Perfil actualizado')
      loadData()
    } catch { toast.error('Error actualizando perfil') }
  }

  const updateStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status`, { status })
    toast.success('Estado actualizado')
    loadData()
  }

  return (
    <div className="page-container py-10">
      <div className="mb-8">
        <p className="text-xs text-campo-600 uppercase tracking-widest mb-1">Portal del productor</p>
        <h1 className="text-2xl font-semibold text-gray-900">{user?.name}</h1>
        <p className="text-sm text-gray-400">{user?.email}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex gap-6">
          {[{ id: 'products', label: 'Mis productos' }, { id: 'orders', label: 'Pedidos recibidos' }, { id: 'profile', label: 'Mi perfil de finca' }].map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setShowForm(false) }}
              className={tab === t.id ? 'tab-active' : 'tab-inactive'}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" /></div>}

      {/* Productos */}
      {!loading && tab === 'products' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-500">{products.length} producto{products.length !== 1 ? 's' : ''}</p>
            <button onClick={() => { setShowForm(!showForm); setEditingProduct(null); setForm(EMPTY_PRODUCT) }}
              className="btn-primary">
              {showForm ? 'Cancelar' : '+ Publicar producto'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={saveProduct} className="bg-white border border-gray-100 rounded-sm p-6 mb-8">
              <h2 className="font-semibold text-gray-900 mb-5">
                {editingProduct ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Nombre del producto *</label>
                  <input name="name" value={form.name} onChange={handleChange} required className="input" />
                </div>
                <div>
                  <label className="label">Precio (COP) *</label>
                  <input name="price" type="number" value={form.price} onChange={handleChange} required className="input" />
                </div>
                <div>
                  <label className="label">Stock disponible</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="label">Unidad de medida</label>
                  <select name="unit" value={form.unit} onChange={handleChange} className="input">
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="unidad">Unidad</option>
                    <option value="libra">Libra</option>
                    <option value="bulto">Bulto</option>
                    <option value="caja">Caja</option>
                  </select>
                </div>
                <div>
                  <label className="label">Región de origen</label>
                  <input name="origin_region" value={form.origin_region} onChange={handleChange} className="input" placeholder="Ej: Fresno, Tolima" />
                </div>
                <div>
                  <label className="label">Fecha de cosecha</label>
                  <input name="harvest_date" type="date" value={form.harvest_date} onChange={handleChange} className="input" />
                </div>
                <div className="md:col-span-2">
                  <label className="label">URL de imagen</label>
                  <input name="image_url" value={form.image_url} onChange={handleChange} className="input" placeholder="https://..." />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Descripción</label>
                  <textarea name="description" value={form.description} onChange={handleChange} className="input resize-none" rows={3} />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button type="submit" className="btn-primary">{editingProduct ? 'Guardar cambios' : 'Publicar'}</button>
                <button type="button" onClick={() => { setShowForm(false); setEditingProduct(null) }} className="btn-secondary">Cancelar</button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(p => (
              <div key={p.id} className="card p-4">
                {p.image_url && (
                  <img src={p.image_url} alt={p.name} className="w-full h-36 object-cover rounded-sm mb-3" />
                )}
                <p className="font-semibold text-gray-900">{p.name}</p>
                <p className="text-sm text-campo-700 font-medium">${p.price?.toLocaleString('es-CO')}/{p.unit}</p>
                <p className="text-xs text-gray-400 mt-1">Stock: {p.stock} {p.unit}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => startEdit(p)} className="btn-secondary text-xs py-1.5 px-3">Editar</button>
                  <button onClick={() => deleteProduct(p.id)} className="text-xs text-red-400 hover:text-red-600 px-2">Eliminar</button>
                </div>
              </div>
            ))}
          </div>

          {products.length === 0 && !showForm && (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🌱</p>
              <p className="text-gray-500 mb-4">Aún no tienes productos publicados</p>
              <button onClick={() => setShowForm(true)} className="btn-primary">Publicar mi primer producto</button>
            </div>
          )}
        </div>
      )}

      {/* Pedidos */}
      {!loading && tab === 'orders' && (
        <div>
          {orders.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">📦</p>
              <p className="text-gray-500">No tienes pedidos aún</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(o => (
                <div key={o.id} className="bg-white border border-gray-100 rounded-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">Pedido #{o.id}</p>
                      <p className="text-sm text-gray-600 mt-1">{o.product_name} — {o.quantity} {o.unit}</p>
                      <p className="text-sm text-campo-700 font-medium mt-1">${o.total_price?.toLocaleString('es-CO')}</p>
                    </div>
                    <select value={o.status} onChange={e => updateStatus(o.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded px-2 py-1.5">
                      {Object.entries(STATUS_LABELS).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-50 grid grid-cols-2 gap-2 text-xs text-gray-500">
                    <div><span className="font-medium">Cliente:</span> {o.client_name}</div>
                    <div><span className="font-medium">Email:</span> {o.client_email}</div>
                    {o.client_phone && <div><span className="font-medium">Teléfono:</span> {o.client_phone}</div>}
                    <div><span className="font-medium">Fecha:</span> {new Date(o.created_at).toLocaleDateString('es-CO')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Perfil */}
      {!loading && tab === 'profile' && (
        <form onSubmit={saveProfile} className="max-w-xl">
          <h2 className="font-semibold text-gray-900 mb-5">Información de tu finca</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Nombre de la finca</label>
              <input name="farm_name" value={profileForm.farm_name} onChange={handleProfileChange} className="input" placeholder="Ej: Finca La Esperanza" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Municipio</label>
                <input name="location" value={profileForm.location} onChange={handleProfileChange} className="input" placeholder="Ej: Fresno, Tolima" />
              </div>
              <div>
                <label className="label">Departamento</label>
                <input name="region" value={profileForm.region} onChange={handleProfileChange} className="input" placeholder="Ej: Tolima" />
              </div>
            </div>
            <div>
              <label className="label">Año de fundación</label>
              <input name="founded_year" type="number" value={profileForm.founded_year} onChange={handleProfileChange} className="input" placeholder="Ej: 1995" />
            </div>
            <div>
              <label className="label">URL de tu foto</label>
              <input name="photo_url" value={profileForm.photo_url} onChange={handleProfileChange} className="input" placeholder="https://..." />
            </div>
            <div>
              <label className="label">Tu historia</label>
              <textarea name="bio" value={profileForm.bio} onChange={handleProfileChange}
                className="input resize-none" rows={5}
                placeholder="Cuéntanos sobre tu finca, tu historia como productor, tus métodos de cultivo..." />
            </div>
          </div>
          <button type="submit" className="btn-primary mt-5">Guardar perfil</button>
        </form>
      )}
    </div>
  )
}
