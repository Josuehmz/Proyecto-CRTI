import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'

export default function Checkout() {
  const { productId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)

  const [form, setForm] = useState({
    client_name: user?.name || '',
    client_email: user?.email || '',
    client_phone: '',
    client_address: '',
    quantity: 1,
    notes: '',
  })

  useEffect(() => {
    api.get(`/products/${productId}`)
      .then(({ data }) => setProduct(data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [productId])

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: name === 'quantity' ? parseFloat(value) || 1 : value }))
  }

  const total = product ? product.price * form.quantity : 0

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.quantity <= 0) { toast.error('La cantidad debe ser mayor a 0'); return }
    if (product && form.quantity > product.stock) {
      toast.error(`Stock insuficiente. Máximo: ${product.stock} ${product.unit}`)
      return
    }
    setSubmitting(true)
    try {
      const { data } = await api.post('/orders', { ...form, product_id: parseInt(productId) })
      setSuccess(data)
      toast.success('¡Pedido realizado con éxito!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al procesar el pedido')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (success) return (
    <div className="page-container py-20 max-w-lg mx-auto text-center">
      <div className="text-5xl mb-6">🌿</div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">¡Pedido confirmado!</h1>
      <p className="text-gray-500 mb-6">
        Tu pedido #{success.id} por <strong>${success.total_price?.toLocaleString('es-CO')}</strong> ha sido registrado correctamente.
      </p>
      <div className="bg-campo-50 rounded-sm p-6 mb-8 text-left">
        <p className="label">Producto</p>
        <p className="text-sm font-medium mb-3">{success.product_name}</p>
        <p className="label">Cantidad</p>
        <p className="text-sm font-medium mb-3">{success.quantity} {success.unit}</p>
        <p className="label">Estado</p>
        <p className="text-sm font-medium text-campo-600">Pendiente de confirmación</p>
      </div>
      <p className="text-xs text-gray-400 mb-6">
        Recibirás confirmación en <strong>{success.client_email}</strong>. El productor se pondrá en contacto contigo pronto.
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/" className="btn-primary">Ver más productos</Link>
        <Link to={`/producto/${productId}`} className="btn-secondary">Volver al producto</Link>
      </div>
    </div>
  )

  return (
    <div className="page-container py-10">
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-campo-600">Productos</Link>
        <span>/</span>
        <Link to={`/producto/${productId}`} className="hover:text-campo-600">{product?.name}</Link>
        <span>/</span>
        <span className="text-gray-700">Comprar</span>
      </nav>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Formulario */}
        <div className="lg:col-span-3">
          <h1 className="text-2xl font-semibold text-gray-900 mb-6">Información del pedido</h1>
          <p className="text-sm text-gray-400 mb-6">
            No necesitas una cuenta para comprar. Solo completa el formulario y el productor se pondrá en contacto contigo.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Nombre completo *</label>
                <input name="client_name" value={form.client_name} onChange={handleChange}
                  required className="input" placeholder="Tu nombre" />
              </div>
              <div>
                <label className="label">Correo electrónico *</label>
                <input name="client_email" type="email" value={form.client_email} onChange={handleChange}
                  required className="input" placeholder="tu@correo.com" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Teléfono / WhatsApp</label>
                <input name="client_phone" value={form.client_phone} onChange={handleChange}
                  className="input" placeholder="300 000 0000" />
              </div>
              <div>
                <label className="label">Cantidad ({product?.unit}) *</label>
                <input
                  name="quantity"
                  type="number"
                  min="0.5"
                  max={product?.stock}
                  step="0.5"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Dirección de entrega</label>
              <input name="client_address" value={form.client_address} onChange={handleChange}
                className="input" placeholder="Ciudad, barrio, dirección (opcional)" />
            </div>

            <div>
              <label className="label">Notas o indicaciones</label>
              <textarea name="notes" value={form.notes} onChange={handleChange}
                className="input resize-none" rows={3}
                placeholder="¿Alguna indicación especial para el productor?" />
            </div>

            <button type="submit" disabled={submitting || product?.stock === 0} className="btn-primary w-full py-3">
              {submitting ? 'Procesando...' : `Confirmar pedido · $${total.toLocaleString('es-CO')}`}
            </button>
          </form>
        </div>

        {/* Resumen */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-100 rounded-sm p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Resumen del pedido</h2>
            {product?.image_url && (
              <img src={product.image_url} alt={product.name}
                className="w-full h-40 object-cover rounded-sm mb-4" />
            )}
            <p className="font-semibold text-gray-900 mb-1">{product?.name}</p>
            <p className="text-xs text-gray-400 mb-4">
              {product?.producer_name} · {product?.origin_region}
            </p>

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Precio unitario</span>
                <span>${product?.price?.toLocaleString('es-CO')} / {product?.unit}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Cantidad</span>
                <span>{form.quantity} {product?.unit}</span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span className="text-campo-700">${total.toLocaleString('es-CO')}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400 leading-relaxed">
                Al confirmar, el productor recibirá tu pedido directamente. 
                Coordinará contigo la entrega y el pago.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
