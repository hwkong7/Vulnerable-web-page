import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../api/auth'
import type { CartItem } from '../api/types'
import { won } from '../api/types'
import SmartImage from '../components/SmartImage'

export default function Cart() {
  const { refresh } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  // Retry once on a transient failure (free-tier cold start) instead of
  // wiping the cart, which made items look like they "disappeared".
  const load = (retry = 1) => {
    setLoading(true)
    client
      .get<CartItem[]>('/api/cart')
      .then((res) => {
        setItems(res.data)
        setLoading(false)
      })
      .catch(() => {
        if (retry > 0) {
          setTimeout(() => load(retry - 1), 1500)
        } else {
          setLoading(false)
        }
      })
  }

  useEffect(() => {
    load()
  }, [])

  // CLIENT-SIDE total (trusted by the server on checkout — intentional).
  const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0)

  const setQty = (item_id: number, quantity: number) => {
    setItems((prev) =>
      prev.map((it) => (it.item_id === item_id ? { ...it, quantity } : it)),
    )
  }

  const removeItem = async (item_id: number) => {
    await client.delete(`/api/cart/${item_id}`)
    load()
  }

  const checkout = async () => {
    setErr('')
    setMsg('')
    try {
      // Price manipulation (intentional): send the client-computed total.
      const res = await client.post('/api/checkout', {
        total,
        items: items.map((it) => ({
          product_id: it.id,
          quantity: it.quantity,
          price: it.price,
        })),
      })
      setMsg(`결제 완료! 주문번호 #${res.data.order_id} · 잔액 ${won(res.data.balance)} 🎉`)
      await refresh()
      load()
    } catch {
      setErr('결제에 실패했어요. 로그인 또는 잔액을 확인하세요 🥲')
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">🛒 장바구니</h1>

      {msg && <div className="ok-box">{msg}</div>}
      {err && <div className="error-box">{err}</div>}

      {loading ? (
        <div className="empty">
          <span className="empty-emoji">🧸</span>
          불러오는 중...
        </div>
      ) : items.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🫧</span>
          장바구니가 비어있어요 <br />
          <Link to="/" className="link">쇼핑하러 가기 →</Link>
        </div>
      ) : (
        <>
          {items.map((it) => (
            <div className="cart-item" key={it.item_id}>
              <div className="cart-thumb">
                <SmartImage
                  base={it.image}
                  alt={it.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div className="product-name">{it.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>
                  {won(it.price)}
                </div>
              </div>
              {/* No min validation: negative quantities allowed (intentional). */}
              <input
                type="number"
                className="input qty-input"
                value={it.quantity}
                onChange={(e) => setQty(it.item_id, Number(e.target.value))}
              />
              <div className="product-price" style={{ minWidth: 90, textAlign: 'right' }}>
                {won(it.price * it.quantity)}
              </div>
              <button
                className="btn btn-ghost"
                style={{ padding: '7px 12px' }}
                onClick={() => void removeItem(it.item_id)}
              >
                삭제
              </button>
            </div>
          ))}

          <div className="card" style={{ marginTop: 18 }}>
            <div className="total-row">
              <span>합계</span>
              <span className="product-price" style={{ fontSize: 24 }}>
                {won(total)}
              </span>
            </div>
            <button className="btn btn-block btn-lg" onClick={() => void checkout()}>
              💳 결제하기
            </button>
          </div>
        </>
      )}
    </div>
  )
}
