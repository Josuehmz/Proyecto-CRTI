import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`)
  }

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'producer' ? '/productor' : '/mi-cuenta'

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      {/* Banner superior */}
      <div className="bg-campo-900 text-campo-100 text-center py-2 text-xs tracking-widest font-light">
        DIRECTO DEL CAMPO — SIN INTERMEDIARIOS
      </div>

      <div className="page-container">
        <div className="flex items-center justify-between h-16 gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-campo-700 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">DC</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-campo-900 leading-tight">Del Campo</p>
              <p className="text-xs text-gray-400 leading-tight tracking-wide">a Tu Mesa</p>
            </div>
          </Link>

          {/* Búsqueda */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar frutas colombianas..."
                className="w-full border border-gray-200 rounded-sm pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-campo-600 focus:ring-1 focus:ring-campo-600 bg-gray-50"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-campo-700">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* Navegación */}
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" className={`btn-ghost ${location.pathname === '/' ? 'text-campo-700' : ''}`}>
              Productos
            </Link>
            {user ? (
              <>
                <Link to={dashboardPath} className="btn-ghost">
                  {user.role === 'admin' ? 'Admin' : user.role === 'producer' ? 'Mi Portal' : 'Mi Cuenta'}
                </Link>
                <button onClick={handleLogout} className="btn-ghost text-gray-400 hover:text-red-500">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Ingresar</Link>
                <Link to="/registro" className="btn-primary ml-2">Registrarse</Link>
              </>
            )}
          </nav>

          {/* Menú móvil */}
          <button
            className="md:hidden p-2 text-gray-500"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Menú móvil desplegado */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-3">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="input flex-1"
              />
              <button type="submit" className="btn-primary px-4">Buscar</button>
            </form>
            <Link to="/" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Productos</Link>
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">
                  {user.role === 'admin' ? 'Admin' : user.role === 'producer' ? 'Mi Portal' : 'Mi Cuenta'}
                </Link>
                <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="block py-2 text-sm text-red-500">
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Ingresar</Link>
                <Link to="/registro" onClick={() => setMenuOpen(false)} className="btn-primary inline-block">Registrarse</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
