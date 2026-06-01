import { useEffect, useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../api/auth'
import type { Product, Review } from '../api/types'
import { won } from '../api/types'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [liked, setLiked] = useState(false)
  const [qty, setQty] = useState(1)
  const [content, setContent] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const loadReviews = () => {
    client
      .get<Review[]>(`/api/products/${id}/reviews`)
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]))
  }

  useEffect(() => {
    client
      .get<Product>(`/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setProduct(null))
    loadReviews()
    // Determine current like state from the likes list.
    client
      .get<Product[]>('/api/likes')
      .then((res) => setLiked(res.data.some((p) => p.id === Number(id))))
      .catch(() => setLiked(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const toggleLike = async () => {
    setErr('')
    try {
      if (liked) {
        await client.delete(`/api/likes/${id}`)
        setLiked(false)
      } else {
        await client.post(`/api/likes/${id}`)
        setLiked(true)
      }
    } catch {
      setErr('로그인이 필요해요 🥲')
    }
  }

  const addToCart = async () => {
    setErr('')
    setMsg('')
    try {
      await client.post('/api/cart', { product_id: Number(id), quantity: qty })
      setMsg('장바구니에 담았어요! 🛒')
    } catch {
      setErr('로그인이 필요해요 🥲')
    }
  }

  const submitReview = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    try {
      await client.post(`/api/products/${id}/reviews`, { content })
      setContent('')
      loadReviews()
    } catch {
      setErr('리뷰를 작성하려면 로그인하세요 🥲')
    }
  }

  if (!product) {
    return (
      <div className="page empty">
        <span className="empty-emoji">🧸</span>
        상품을 불러오는 중...
      </div>
    )
  }

  return (
    <div className="page">
      <div className="card" style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div
          className="product-thumb"
          style={{ width: 280, height: 280, borderRadius: 'var(--radius)', flexShrink: 0 }}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius)' }}
            />
          ) : (
            <span>🧁</span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <h1 className="page-title" style={{ marginTop: 0 }}>
            {product.name}
          </h1>
          <p className="muted">{product.description}</p>
          <div className="product-price" style={{ fontSize: 26, margin: '12px 0' }}>
            {won(product.price)}
          </div>
          <div className="product-stock" style={{ marginBottom: 16 }}>
            재고 {product.stock}개
          </div>

          <div className="row" style={{ marginBottom: 14 }}>
            <span className="muted">수량</span>
            {/* No min validation: negative/arbitrary quantities allowed (intentional). */}
            <input
              type="number"
              className="input qty-input"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>

          <div className="row">
            <button className="btn btn-lg" onClick={() => void addToCart()}>
              🛒 장바구니 담기
            </button>
            <button
              className={`heart-btn ${liked ? 'liked' : ''}`}
              onClick={() => void toggleLike()}
            >
              {liked ? '💖 좋아요 됨' : '🤍 좋아요'}
            </button>
          </div>

          {msg && (
            <div className="ok-box" style={{ marginTop: 14 }}>
              {msg} <Link to="/cart" className="link">장바구니 보기 →</Link>
            </div>
          )}
          {err && (
            <div className="error-box" style={{ marginTop: 14 }}>
              {err}
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <h2 className="page-title" style={{ fontSize: 20, marginTop: 32 }}>
        💬 리뷰 ({reviews.length})
      </h2>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={submitReview}>
          <div className="field">
            <label>리뷰 작성하기 {user ? `(@${user.username})` : ''}</label>
            <textarea
              className="input"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="이 상품 어땠나요? 💕"
            />
          </div>
          <button className="btn" type="submit">
            리뷰 등록
          </button>
        </form>
      </div>

      {reviews.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🫧</span>
          아직 리뷰가 없어요
        </div>
      ) : (
        reviews.map((r) => (
          <div className="review" key={r.id}>
            <div className="review-head">
              <span className="review-author">🐰 {r.username}</span>
              <span>{r.created_at}</span>
            </div>
            {/* STORED XSS (intentional): review content rendered raw, unescaped. */}
            <div dangerouslySetInnerHTML={{ __html: r.content }} />
          </div>
        ))
      )}
    </div>
  )
}
