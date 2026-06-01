import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../api/auth'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await login(username, password)
      navigate('/')
    } catch {
      setErr('아이디 또는 비밀번호가 틀렸어요 🥲')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-wrap">
      <div className="card">
        <h1 className="page-title center">🍡 모찌마켓 로그인</h1>
        {err && <div className="error-box">{err}</div>}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label>아이디</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
            />
          </div>
          <div className="field">
            <label>비밀번호</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>
          <button className="btn btn-block btn-lg" type="submit" disabled={busy}>
            {busy ? '로그인 중...' : '로그인 💕'}
          </button>
        </form>
        <p className="center muted" style={{ marginTop: 16 }}>
          처음이신가요? <Link to="/signup" className="link">회원가입</Link>
        </p>
      </div>
    </div>
  )
}
