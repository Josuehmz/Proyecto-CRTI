import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'

export default function FarmerStory() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [farmer, setFarmer] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data)
        return Promise.all([
          api.get(`/farmers/${data.producer_id}`),
          api.get('/products', { params: { producer_id: data.producer_id } }),
        ])
      })
      .then(([f, p]) => {
        setFarmer(f.data)
        setProducts(p.data.filter(pr => pr.id !== parseInt(id)))
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="page-container py-10">
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-campo-600">Productos</Link>
        <span>/</span>
        <Link to={`/producto/${id}`} className="hover:text-campo-600">{product?.name}</Link>
        <span>/</span>
        <span className="text-gray-700">Historia del productor</span>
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
            const isActive = tab.label === 'Historia'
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

      {farmer && (
        <div className="max-w-3xl">
          {/* Cabecera del productor */}
          <div className="flex flex-col md:flex-row gap-8 mb-10">
            {farmer.photo_url ? (
              <img
                src={farmer.photo_url}
                alt={farmer.name}
                className="w-48 h-48 object-cover rounded-sm border border-gray-100 shrink-0"
              />
            ) : (
              <div className="w-48 h-48 bg-campo-100 rounded-sm flex items-center justify-center text-campo-600 text-6xl font-light shrink-0">
                {farmer.name?.[0]}
              </div>
            )}
            <div>
              <p className="text-xs text-campo-600 font-semibold tracking-widest uppercase mb-2">Productor</p>
              <h1 className="text-3xl font-semibold text-gray-900 mb-1">{farmer.name}</h1>
              <p className="text-lg text-campo-700 font-medium mb-3">{farmer.farm_name}</p>

              <div className="flex flex-wrap gap-3">
                {farmer.location && (
                  <span className="badge bg-campo-50 text-campo-700">📍 {farmer.location}</span>
                )}
                {farmer.region && (
                  <span className="badge bg-tierra-50 text-tierra-700">🗺️ {farmer.region}</span>
                )}
                {farmer.founded_year && (
                  <span className="badge bg-gray-50 text-gray-600">📅 Desde {farmer.founded_year}</span>
                )}
              </div>
            </div>
          </div>

          {/* Historia */}
          {farmer.bio && (
            <div className="mb-10">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">Historia</h2>
              <p className="text-gray-700 leading-relaxed text-base">{farmer.bio}</p>
            </div>
          )}

          {/* Impacto de tu compra */}
          <div className="bg-campo-50 rounded-sm p-6 mb-10">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-campo-600 mb-4">¿Qué logra tu compra?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: '🤝', title: 'Precio justo', desc: 'El productor recibe el valor real de su trabajo, sin descuentos de intermediarios.' },
                { icon: '🌱', title: 'Campo colombiano', desc: 'Fortaleces la agricultura nacional y la economía rural de la región.' },
                { icon: '📦', title: 'Producto fresco', desc: 'Al comprar directo, el producto llega más fresco a tu mesa.' },
              ].map(item => (
                <div key={item.title} className="text-center p-4">
                  <span className="text-2xl">{item.icon}</span>
                  <p className="font-medium text-sm text-gray-900 mt-2 mb-1">{item.title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Otros productos del productor */}
          {products.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
                Otros productos de {farmer.name}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.slice(0, 3).map(p => (
                  <Link key={p.id} to={`/producto/${p.id}`} className="card group">
                    <div className="aspect-video overflow-hidden bg-gray-50">
                      <img
                        src={p.image_url || ''}
                        alt={p.name}
                        onError={e => { e.target.style.display = 'none' }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                      <p className="text-xs text-campo-600 mt-0.5">${p.price?.toLocaleString('es-CO')}/{p.unit}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <Link to={`/checkout/${id}`} className="btn-primary">
              Comprar {product?.name} de {farmer.name}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
