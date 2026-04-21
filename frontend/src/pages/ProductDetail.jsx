import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import api from '../api/client'

const FALLBACK = 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800'

const TABS = [
  { label: 'Información', path: '' },
  { label: 'Recetas', path: 'recetas' },
  { label: 'Consejos', path: 'consejos' },
  { label: 'Historia', path: 'historia' },
]

const statusLabel = {
  pendiente: 'Pendiente', confirmado: 'Confirmado',
  en_preparacion: 'En preparación', enviado: 'Enviado',
  entregado: 'Entregado', cancelado: 'Cancelado',
}

function DaysAgo(dateStr) {
  if (!dateStr) return null
  const diff = Math.floor((new Date() - new Date(dateStr)) / 86400000)
  return diff === 0 ? 'Cosechado hoy' : `Cosechado hace ${diff} día${diff !== 1 ? 's' : ''}`
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState(false)
  const qrURL = `${window.location.origin}/producto/${id}`

  useEffect(() => {
    setLoading(true)
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!product) return null

  const freshnessDays = DaysAgo(product.harvest_date)

  return (
    <div className="page-container py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-campo-600">Productos</Link>
        <span>/</span>
        <span className="text-gray-700">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Imagen */}
        <div>
          <div className="aspect-square rounded-sm overflow-hidden bg-gray-50">
            <img
              src={product.image_url || FALLBACK}
              alt={product.name}
              onError={e => { e.target.src = FALLBACK }}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Tabs de navegación del producto */}
          <div className="mt-4 border-b border-gray-200">
            <div className="flex gap-1">
              {TABS.map(tab => {
                const href = tab.path ? `/producto/${id}/${tab.path}` : `/producto/${id}`
                const isActive = tab.path === ''
                return (
                  <Link
                    key={tab.label}
                    to={href}
                    className={isActive ? 'tab-active' : 'tab-inactive'}
                    style={{ paddingLeft: '1rem', paddingRight: '1rem' }}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-xs text-campo-600 font-semibold tracking-widest uppercase mb-2">
            {product.category}
          </p>
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">{product.name}</h1>

          {/* Productor */}
          <Link to={`/producto/${id}/historia`} className="flex items-center gap-2 mb-5 hover:opacity-80 transition-opacity">
            {product.photo_url ? (
              <img src={product.photo_url} alt={product.producer_name} className="w-9 h-9 rounded-full object-cover" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-campo-100 flex items-center justify-center text-campo-700 text-sm font-semibold">
                {product.producer_name?.[0]}
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-800">{product.producer_name}</p>
              <p className="text-xs text-gray-400">{product.farm_name || product.location}</p>
            </div>
          </Link>

          {/* Precio y stock */}
          <div className="flex items-baseline gap-3 mb-5">
            <span className="text-3xl font-semibold text-campo-700">
              ${product.price?.toLocaleString('es-CO')}
            </span>
            <span className="text-gray-400 text-sm">/ {product.unit}</span>
          </div>

          {/* Badges de trazabilidad */}
          <div className="flex flex-wrap gap-2 mb-6">
            {product.origin_region && (
              <span className="badge bg-campo-50 text-campo-700">📍 {product.origin_region}</span>
            )}
            {freshnessDays && (
              <span className="badge bg-tierra-50 text-tierra-700">🌿 {freshnessDays}</span>
            )}
            {product.stock > 0 && (
              <span className="badge bg-green-50 text-green-700">✓ {product.stock} {product.unit} disponibles</span>
            )}
          </div>

          {/* Descripción */}
          <p className="text-sm text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {/* Trazabilidad */}
          <div className="bg-campo-50 rounded-sm p-4 mb-6 grid grid-cols-2 gap-4">
            <div>
              <p className="label">Región de origen</p>
              <p className="text-sm font-medium">{product.origin_region || '—'}</p>
            </div>
            <div>
              <p className="label">Finca</p>
              <p className="text-sm font-medium">{product.farm_name || product.producer_name}</p>
            </div>
            <div>
              <p className="label">Fecha de cosecha</p>
              <p className="text-sm font-medium">
                {product.harvest_date
                  ? new Date(product.harvest_date).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
                  : '—'}
              </p>
            </div>
            <div>
              <p className="label">Categoría</p>
              <p className="text-sm font-medium capitalize">{product.category}</p>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 flex-wrap">
            {product.stock > 0 ? (
              <Link to={`/checkout/${id}`} className="btn-primary">
                Comprar ahora
              </Link>
            ) : (
              <button disabled className="btn-primary opacity-50 cursor-not-allowed">Agotado</button>
            )}
            <Link to={`/producto/${id}/recetas`} className="btn-secondary">Ver recetas</Link>
            <button
              onClick={() => setShowQR(!showQR)}
              className="btn-ghost border border-gray-200 px-4 py-2.5 rounded-sm text-sm"
            >
              {showQR ? 'Ocultar QR' : 'Código QR'}
            </button>
          </div>

          {/* QR Code */}
          {showQR && (
            <div className="mt-6 p-6 border border-gray-100 rounded-sm bg-white text-center">
              <p className="text-xs text-gray-500 mb-4 tracking-wide uppercase">Código QR del producto</p>
              <div className="inline-block p-4 bg-white border border-gray-100 rounded-sm">
                <QRCodeSVG value={qrURL} size={180} fgColor="#052e16" bgColor="#ffffff" />
              </div>
              <p className="text-xs text-gray-400 mt-3 break-all">{qrURL}</p>
              <p className="text-xs text-gray-400 mt-2">
                Escanea para ver información completa de este producto
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Accesos rápidos a secciones */}
      <div className="mt-14 border-t border-gray-100 pt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: '🍽️', label: 'Recetas', desc: 'Ideas para cocinar con este producto', path: 'recetas' },
          { icon: '💡', label: 'Consejos', desc: 'Almacenamiento, salud y cocina', path: 'consejos' },
          { icon: '🌾', label: 'Historia del productor', desc: `Conoce a ${product.producer_name}`, path: 'historia' },
        ].map(s => (
          <Link
            key={s.path}
            to={`/producto/${id}/${s.path}`}
            className="card p-5 flex items-start gap-4 hover:border-campo-200"
          >
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="font-medium text-gray-900 text-sm">{s.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
            </div>
            <svg className="w-4 h-4 text-gray-300 ml-auto mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  )
}
