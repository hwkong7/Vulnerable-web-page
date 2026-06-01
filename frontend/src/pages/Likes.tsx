import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import type { Product } from '../api/types'
import ProductCard from '../components/ProductCard'

export default function Likes() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [needLogin, setNeedLogin] = useState(false)

  useEffect(() => {
    client
      .get<Product[]>('/api/likes')
      .then((res) => setProducts(res.data))
      .catch(() => setNeedLogin(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <h1 className="page-title">💕 좋아요한 상품</h1>

      {loading ? (
        <div className="empty">
          <span className="empty-emoji">🧸</span>
          불러오는 중...
        </div>
      ) : needLogin ? (
        <div className="empty">
          <span className="empty-emoji">🔒</span>
          로그인이 필요해요 <br />
          <Link to="/login" className="link">로그인하러 가기 →</Link>
        </div>
      ) : products.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🤍</span>
          아직 좋아요한 상품이 없어요
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
