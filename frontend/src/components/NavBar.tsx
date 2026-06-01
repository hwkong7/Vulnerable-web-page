import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../api/auth'
import { won } from '../api/types'

export default function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    navigate(`/?q=${encodeURIComponent(q)}`)
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          🍡 모찌마켓
        </Link>

        <form className="nav-search" onSubmit={onSearch}>
          <span>🔍</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="귀여운 상품 찾기..."
          />
        </form>

        <div className="nav-links">
          <NavLink to="/likes" className="nav-link">
            💕 좋아요
          </NavLink>
          <NavLink to="/cart" className="nav-link">
            🛒 장바구니
          </NavLink>
          <NavLink to="/profile" className="nav-link">
            🐰 내정보
          </NavLink>
          {/* No role guard: visible to ANY logged-in user (intentional). */}
          {user && (
            <NavLink to="/admin" className="nav-link">
              👑 관리자
            </NavLink>
          )}

          {user ? (
            <>
              <span className="balance-pill">💰 {won(user.balance)}</span>
              <button
                className="btn btn-ghost"
                style={{ padding: '7px 14px' }}
                onClick={() => void logout()}
              >
                로그아웃
              </button>
            </>
          ) : (
            <NavLink to="/login" className="nav-link active">
              로그인
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )
}
