import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../api/auth'
import type { Order } from '../api/types'
import { won } from '../api/types'

export default function Profile() {
  const { user, loading, refresh } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const loadOrders = () => {
    client
      .get<Order[]>('/api/orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
  }

  useEffect(() => {
    if (user) loadOrders()
  }, [user])

  const charge = async () => {
    setErr('')
    setMsg('')
    try {
      const res = await client.post('/api/wallet/charge', { amount: Number(amount) })
      setMsg(`충전 완료! 현재 잔액 ${won(res.data.balance)} 💰`)
      setAmount('')
      await refresh()
    } catch {
      setErr('충전에 실패했어요 🥲')
    }
  }

  if (loading) {
    return (
      <div className="page empty">
        <span className="empty-emoji">🧸</span>
        불러오는 중...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page empty">
        <span className="empty-emoji">🔒</span>
        로그인이 필요해요 <br />
        <Link to="/login" className="link">로그인하러 가기 →</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">🐰 내 정보</h1>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row spread">
          <div>
            <div className="product-name" style={{ fontSize: 20 }}>
              {user.username}{' '}
              {user.role === 'admin' ? (
                <span className="badge badge-admin">관리자</span>
              ) : (
                <span className="badge">회원</span>
              )}
            </div>
            <div className="muted" style={{ marginTop: 4 }}>
              {user.email ?? '이메일 없음'}
            </div>
          </div>
          <div className="balance-pill" style={{ fontSize: 16, padding: '10px 16px' }}>
            💰 {won(user.balance)}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 className="page-title" style={{ fontSize: 18, marginTop: 0 }}>
          💳 지갑 충전
        </h2>
        {msg && <div className="ok-box">{msg}</div>}
        {err && <div className="error-box">{err}</div>}
        <div className="row">
          <input
            type="number"
            className="input"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="충전 금액 (원)"
            style={{ flex: 1 }}
          />
          <button className="btn" onClick={() => void charge()}>
            충전하기
          </button>
        </div>
      </div>

      <h2 className="page-title" style={{ fontSize: 18 }}>
        📦 내 주문 내역
      </h2>
      {orders.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🫧</span>
          주문 내역이 없어요
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>주문번호</th>
              <th>금액</th>
              <th>상태</th>
              <th>일시</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{won(o.total)}</td>
                <td>{o.status}</td>
                <td>{o.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
