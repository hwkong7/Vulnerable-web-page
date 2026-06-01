import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import type { User } from '../api/auth'
import { won } from '../api/types'

interface Dashboard {
  tenant_id: string
  plan: string
  billing_contact: string
  total_users: number
  total_orders: number
  gross_revenue: number
}

export default function Admin() {
  const [users, setUsers] = useState<User[]>([])
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    // No client-side role guard (intentional): renders whatever the API returns.
    client
      .get<{ admin_users: User[] }>('/api/admin/users')
      .then((res) => setUsers(res.data.admin_users))
      .catch(() => setErr('관리자 데이터를 불러오지 못했어요'))
    client
      .get<Dashboard>('/api/admin/dashboard')
      .then((res) => setDashboard(res.data))
      .catch(() => {})
  }, [])

  return (
    <div className="page">
      <h1 className="page-title">👑 관리자 대시보드</h1>
      {err && <div className="error-box">{err}</div>}

      {dashboard && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">테넌트</div>
            <div className="stat-value" style={{ fontSize: 16 }}>
              {dashboard.tenant_id}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">플랜</div>
            <div className="stat-value" style={{ fontSize: 16 }}>
              {dashboard.plan}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">청구 담당자</div>
            <div className="stat-value" style={{ fontSize: 14 }}>
              {dashboard.billing_contact}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">총 회원</div>
            <div className="stat-value">{dashboard.total_users}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">총 주문</div>
            <div className="stat-value">{dashboard.total_orders}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">총 매출</div>
            <div className="stat-value" style={{ fontSize: 18 }}>
              {won(dashboard.gross_revenue)}
            </div>
          </div>
        </div>
      )}

      <h2 className="page-title" style={{ fontSize: 18 }}>
        👥 전체 회원
      </h2>
      {users.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🫧</span>
          표시할 회원이 없어요 <br />
          <Link to="/" className="link">홈으로 →</Link>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>아이디</th>
              {/* Renders passwords as returned by the API (intentional). */}
              <th>비밀번호</th>
              <th>이메일</th>
              <th>권한</th>
              <th>잔액</th>
              <th>토큰</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.password}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{won(u.balance)}</td>
                <td>{u.token}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
