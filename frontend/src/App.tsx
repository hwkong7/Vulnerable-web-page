import { Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Cart from './pages/Cart'
import Likes from './pages/Likes'
import Profile from './pages/Profile'
import Admin from './pages/Admin'

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Cart />} />
        <Route path="/likes" element={<Likes />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route
          path="*"
          element={
            <div className="page empty">
              <span className="empty-emoji">🫥</span>
              페이지를 찾을 수 없어요
            </div>
          }
        />
      </Routes>
    </>
  )
}
