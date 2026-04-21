import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import api from '../api/client'

const REGIONS = ['Todos', 'Tolima', 'Cundinamarca', 'Antioquia', 'Valle del Cauca', 'Huila']

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [regionFilter, setRegionFilter] = useState('Todos')

  const searchQuery = searchParams.get('search') || ''

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (searchQuery) params.search = searchQuery
    if (regionFilter !== 'Todos') params.region = regionFilter
    api.get('/products', { params })
      .then(({ data }) => setProducts(data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [searchQuery, regionFilter])

  const clearSearch = () => setSearchParams({})

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-campo-950 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1400')" }}
        />
        <div className="relative page-container py-20 md:py-28 text-center">
          <p className="text-campo-400 text-xs tracking-widest uppercase mb-4">Frutas colombianas directas del productor</p>
          <h1 className="text-3xl md:text-5xl font-light text-white mb-4 leading-tight">
            Del campo<br /><em className="font-semibold not-italic text-campo-300">a tu mesa</em>
          </h1>
          <p className="text-campo-300 max-w-md mx-auto text-sm leading-relaxed">
            Compra frutas directamente del campesino colombiano. Frescura garantizada, 
            trazabilidad completa y precio justo sin intermediarios.
          </p>
          <div className="mt-8 flex gap-3 justify-center flex-wrap">
            <a href="#productos" className="btn-primary">Ver productos</a>
            <a href="#como-funciona" className="btn-secondary border-campo-500 text-campo-300 hover:bg-campo-900">¿Cómo funciona?</a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-campo-800 text-white">
        <div className="page-container py-6 grid grid-cols-3 gap-4 text-center">
          {[
            { num: '10+', label: 'Productos frescos' },
            { num: '3', label: 'Productores colombianos' },
            { num: '100%', label: 'Sin intermediarios' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-xl font-semibold text-campo-200">{s.num}</p>
              <p className="text-xs text-campo-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Catálogo */}
      <section id="productos" className="page-container py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="section-title">Frutas disponibles</h2>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-1">
                Resultados para: <strong>"{searchQuery}"</strong>
                <button onClick={clearSearch} className="ml-2 text-campo-600 hover:underline">Limpiar</button>
              </p>
            )}
          </div>
          {/* Filtro región */}
          <div className="flex gap-2 flex-wrap">
            {REGIONS.map(r => (
              <button
                key={r}
                onClick={() => setRegionFilter(r)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                  regionFilter === r
                    ? 'bg-campo-700 text-white border-campo-700'
                    : 'border-gray-200 text-gray-600 hover:border-campo-400'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-square bg-gray-100" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                  <div className="h-4 bg-gray-100 rounded" />
                  <div className="h-3 bg-gray-100 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🌿</p>
            <p className="text-gray-500">No se encontraron productos</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="bg-campo-50 py-16">
        <div className="page-container">
          <h2 className="section-title text-center mb-12">¿Cómo funciona?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: '🌱', step: '01', title: 'El productor publica', desc: 'El campesino registra su producto con información de origen, frescura y precio directo.' },
              { icon: '🔍', step: '02', title: 'Tú exploras', desc: 'Navega el catálogo, filtra por región, lee recetas, consejos y la historia del productor.' },
              { icon: '📱', step: '03', title: 'Escanea el QR', desc: 'Cada producto tiene un código QR con información ampliada: trazabilidad completa.' },
              { icon: '🛒', step: '04', title: 'Compra directo', desc: 'Compra sin intermediarios. El dinero va directamente al campesino colombiano.' },
            ].map(s => (
              <div key={s.step} className="text-center p-6">
                <p className="text-4xl mb-3">{s.icon}</p>
                <p className="text-xs text-campo-600 font-semibold tracking-widest mb-2">{s.step}</p>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA productor */}
      <section className="bg-campo-900 text-white py-16">
        <div className="page-container text-center">
          <h2 className="text-2xl font-semibold mb-3">¿Eres productor agrícola?</h2>
          <p className="text-campo-300 mb-8 max-w-md mx-auto text-sm">
            Publica tus productos, llega a compradores urbanos y recibe pagos directos. 
            Sin comisiones abusivas, con soporte completo.
          </p>
          <a href="/registro" className="btn-primary bg-campo-600 hover:bg-campo-500">
            Registra tus productos
          </a>
        </div>
      </section>
    </div>
  )
}
