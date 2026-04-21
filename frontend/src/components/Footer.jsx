import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-campo-950 text-campo-200 mt-20">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-campo-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">DC</span>
              </div>
              <span className="text-white font-semibold">Del Campo a Tu Mesa</span>
            </div>
            <p className="text-sm text-campo-400 leading-relaxed">
              Conectamos directamente al campesino colombiano con el consumidor urbano. 
              Sin intermediarios, con transparencia y trazabilidad en cada producto.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-widest text-campo-400 uppercase mb-4">Plataforma</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Productos</Link></li>
              <li><Link to="/registro" className="hover:text-white transition-colors">Registrarse como productor</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Ingresar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-widest text-campo-400 uppercase mb-4">Proyecto CRTI</h4>
            <p className="text-sm text-campo-400 leading-relaxed">
              Escuela Colombiana de Ingeniería Julio Garavito<br />
              Solución tecnológica para fortalecer el agro nacional.
            </p>
          </div>
        </div>
        <div className="border-t border-campo-800 mt-10 pt-6 text-xs text-campo-500 text-center">
          © 2026 Del Campo a Tu Mesa · Todos los derechos reservados
        </div>
      </div>
    </footer>
  )
}
