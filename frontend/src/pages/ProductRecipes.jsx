import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'

const DIFFICULTY_COLOR = {
  'Fácil': 'bg-green-50 text-green-700',
  'Media': 'bg-yellow-50 text-yellow-700',
  'Difícil': 'bg-red-50 text-red-700',
}

export default function ProductRecipes() {
  const { id } = useParams()
  const [recipes, setRecipes] = useState([])
  const [product, setProduct] = useState(null)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/recipes/product/${id}`),
    ]).then(([p, r]) => {
      setProduct(p.data)
      setRecipes(r.data)
      if (r.data.length > 0) setSelected(r.data[0])
    }).finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="page-container py-10">
      {/* Breadcrumb / Tabs */}
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-campo-600">Productos</Link>
        <span>/</span>
        <Link to={`/producto/${id}`} className="hover:text-campo-600">{product?.name}</Link>
        <span>/</span>
        <span className="text-gray-700">Recetas</span>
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
            const isActive = tab.label === 'Recetas'
            return (
              <Link
                key={tab.label}
                to={tab.path}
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
          <h1 className="text-2xl font-semibold text-gray-900">Recetas con {product?.name}</h1>
          <p className="text-sm text-gray-400">Todas las recetas usan únicamente {product?.name} de {product?.origin_region}</p>
        </div>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🍽️</p>
          <p className="text-gray-500">Aún no hay recetas para este producto</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de recetas */}
          <div className="space-y-3">
            {recipes.map(r => (
              <button
                key={r.id}
                onClick={() => setSelected(r)}
                className={`w-full text-left p-4 rounded-sm border transition-all ${
                  selected?.id === r.id
                    ? 'border-campo-600 bg-campo-50'
                    : 'border-gray-100 bg-white hover:border-campo-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {r.image_url ? (
                    <img src={r.image_url} alt={r.title} className="w-12 h-12 rounded-sm object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 bg-campo-100 rounded-sm flex items-center justify-center text-xl shrink-0">🍽️</div>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-gray-900 truncate">{r.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`badge text-xs ${DIFFICULTY_COLOR[r.difficulty] || 'bg-gray-50 text-gray-600'}`}>
                        {r.difficulty}
                      </span>
                      <span className="text-xs text-gray-400">{r.prep_time} min</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Receta seleccionada */}
          {selected && (
            <div className="lg:col-span-2 bg-white border border-gray-100 rounded-sm overflow-hidden">
              {selected.image_url && (
                <img src={selected.image_url} alt={selected.title} className="w-full h-56 object-cover" />
              )}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">{selected.title}</h2>
                  <div className="flex gap-2 shrink-0">
                    <span className={`badge ${DIFFICULTY_COLOR[selected.difficulty] || 'bg-gray-50 text-gray-600'}`}>
                      {selected.difficulty}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-6">{selected.description}</p>

                <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-lg font-semibold text-campo-700">{selected.prep_time}</p>
                    <p className="text-xs text-gray-400">minutos</p>
                  </div>
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-lg font-semibold text-campo-700">{selected.servings}</p>
                    <p className="text-xs text-gray-400">porciones</p>
                  </div>
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-lg font-semibold text-campo-700">{selected.difficulty}</p>
                    <p className="text-xs text-gray-400">dificultad</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Ingredientes</h3>
                    <ul className="space-y-2">
                      {(typeof selected.ingredients === 'string'
                        ? JSON.parse(selected.ingredients)
                        : selected.ingredients
                      ).map((ing, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-campo-500 mt-0.5">·</span>
                          {ing}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Preparación</h3>
                    <ol className="space-y-3">
                      {(typeof selected.steps === 'string'
                        ? JSON.parse(selected.steps)
                        : selected.steps
                      ).map((step, i) => (
                        <li key={i} className="flex gap-3 text-sm text-gray-600">
                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-campo-700 text-white text-xs flex items-center justify-center font-medium">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
