import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      toast.success(`Bienvenido, ${user.name}`)
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'producer') navigate('/productor')
      else navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-campo-700 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">DC</span>
            </div>
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">Ingresar</h1>
          <p className="text-sm text-gray-400 mt-1">Accede a tu cuenta</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Correo electrónico</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              required className="input" placeholder="tu@correo.com" />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              required className="input" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-campo-700 font-medium hover:underline">Regístrate</Link>
          </p>
        </div>

        {/* Cuentas de prueba */}
        <div className="mt-8 p-4 bg-campo-50 rounded-sm">
          <p className="text-xs font-semibold text-campo-700 uppercase tracking-wide mb-3">Cuentas de prueba</p>
          {[
            { label: 'Admin', email: 'admin@delcampo.co', pwd: 'admin123' },
            { label: 'Productor', email: 'carlos@fincalaesperanza.co', pwd: 'prod123' },
            { label: 'Cliente', email: 'cliente@test.co', pwd: 'cliente123' },
          ].map(acc => (
            <button
              key={acc.label}
              type="button"
              onClick={() => setForm({ email: acc.email, password: acc.pwd })}
              className="w-full text-left p-2 rounded hover:bg-campo-100 transition-colors mb-1 last:mb-0"
            >
              <p className="text-xs font-medium text-campo-800">{acc.label}</p>
              <p className="text-xs text-gray-400">{acc.email}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
