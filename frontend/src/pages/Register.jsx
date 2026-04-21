import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client', phone: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await register(form.name, form.email, form.password, form.role, form.phone)
      toast.success(`¡Bienvenido, ${user.name}!`)
      if (user.role === 'producer') navigate('/productor')
      else navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al registrarse')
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
          <h1 className="text-2xl font-semibold text-gray-900">Crear cuenta</h1>
          <p className="text-sm text-gray-400 mt-1">Únete a la plataforma</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nombre completo</label>
            <input name="name" value={form.name} onChange={handleChange}
              required className="input" placeholder="Tu nombre" />
          </div>
          <div>
            <label className="label">Correo electrónico</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              required className="input" placeholder="tu@correo.com" />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              required className="input" placeholder="Mínimo 6 caracteres" minLength={6} />
          </div>
          <div>
            <label className="label">Teléfono (opcional)</label>
            <input name="phone" value={form.phone} onChange={handleChange}
              className="input" placeholder="300 000 0000" />
          </div>
          <div>
            <label className="label">Tipo de cuenta</label>
            <select name="role" value={form.role} onChange={handleChange} className="input">
              <option value="client">Consumidor — Quiero comprar frutas</option>
              <option value="producer">Productor — Quiero vender mis productos</option>
            </select>
          </div>

          {form.role === 'producer' && (
            <div className="bg-campo-50 rounded-sm p-4 text-sm text-campo-700">
              <p className="font-medium mb-1">¡Perfecto! Como productor podrás:</p>
              <ul className="text-xs text-campo-600 space-y-1 list-disc list-inside">
                <li>Publicar tus productos con foto, precio y descripción</li>
                <li>Gestionar tu perfil de finca</li>
                <li>Recibir y gestionar pedidos directamente</li>
              </ul>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-campo-700 font-medium hover:underline">Ingresa</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
