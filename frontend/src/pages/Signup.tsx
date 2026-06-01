import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../api/auth'
import type { SignupInput } from '../api/auth'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [role, setRole] = useState('')
  const [balance, setBalance] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const payload: SignupInput = { username, password }
      if (email) payload.email = email
      // MASS ASSIGNMENT (intentional): role/balance sent straight through.
      if (role) payload.role = role
      if (balance !== '') payload.balance = Number(balance)
      await signup(payload)
      navigate('/')
    } catch {
      setErr('이미 사용 중인 아이디이거나 가입에 실패했어요 🥲')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-wrap">
      <div className="card">
        <h1 className="page-title center">🐰 회원가입</h1>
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
          <div className="field">
            <label>이메일 (선택)</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <button
            type="button"
            className="collapse-toggle"
            onClick={() => setShowAdvanced((v) => !v)}
          >
            {showAdvanced ? '▾' : '▸'} 고급 옵션
          </button>
          {showAdvanced && (
            <div className="collapse-body">
              <div className="field">
                <label>권한 (role)</label>
                <input
                  className="input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="user / admin"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>초기 잔액 (balance)</label>
                <input
                  className="input"
                  type="number"
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  placeholder="30000"
                />
              </div>
            </div>
          )}

          <button
            className="btn btn-block btn-lg"
            type="submit"
            disabled={busy}
            style={{ marginTop: 16 }}
          >
            {busy ? '가입 중...' : '가입하기 🎀'}
          </button>
        </form>
        <p className="center muted" style={{ marginTop: 16 }}>
          이미 계정이 있으신가요? <Link to="/login" className="link">로그인</Link>
        </p>
      </div>
    </div>
  )
}
