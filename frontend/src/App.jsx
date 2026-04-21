import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import ProductRecipes from './pages/ProductRecipes'
import ProductTips from './pages/ProductTips'
import FarmerStory from './pages/FarmerStory'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import ProducerDashboard from './pages/producer/ProducerDashboard'
import ClientDashboard from './pages/client/ClientDashboard'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-6 h-6 border-2 border-campo-700 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/producto/:id/recetas" element={<ProductRecipes />} />
          <Route path="/producto/:id/consejos" element={<ProductTips />} />
          <Route path="/producto/:id/historia" element={<FarmerStory />} />
          <Route path="/checkout/:productId" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/productor" element={
            <ProtectedRoute roles={['producer', 'admin']}><ProducerDashboard /></ProtectedRoute>
          } />
          <Route path="/mi-cuenta" element={
            <ProtectedRoute roles={['client', 'producer', 'admin']}><ClientDashboard /></ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
