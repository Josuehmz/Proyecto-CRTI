import { Link } from 'react-router-dom'

const FALLBACK = 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600'

export default function ProductCard({ product }) {
  const imgSrc = product.image_url || FALLBACK

  return (
    <Link to={`/producto/${product.id}`} className="card group block">
      <div className="aspect-square overflow-hidden bg-gray-50">
        <img
          src={imgSrc}
          alt={product.name}
          onError={e => { e.target.src = FALLBACK }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1 truncate">
          {product.origin_region || 'Colombia'}
        </p>
        <h3 className="font-semibold text-gray-900 mb-1 truncate">{product.name}</h3>
        <p className="text-xs text-gray-500 mb-3 truncate">
          {product.producer_name} · {product.farm_name || product.location}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-campo-700 font-semibold text-sm">
            ${product.price?.toLocaleString('es-CO')}<span className="text-xs font-normal text-gray-400"> /{product.unit}</span>
          </span>
          <span className="text-xs text-gray-400">
            {product.stock > 0
              ? <span className="text-campo-600">· {product.stock} {product.unit} disp.</span>
              : <span className="text-red-400">Agotado</span>
            }
          </span>
        </div>
      </div>
    </Link>
  )
}
