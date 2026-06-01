import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '../api/client'
import type { Product } from '../api/types'
import ProductCard from '../components/ProductCard'

export default function Home() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    client
      .get<Product[]>('/api/products', { params: q ? { q } : {} })
      .then((res) => {
        if (active) setProducts(res.data)
      })
      .catch(() => {
        if (active) setProducts([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [q])

  return (
    <div className="page">
      <h1 className="page-title">
        {q ? `🔍 "${q}" 검색 결과` : '🍡 오늘의 귀여운 상품'}
      </h1>

      {loading ? (
        <div className="empty">
          <span className="empty-emoji">🧸</span>
          불러오는 중...
        </div>
      ) : products.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🫧</span>
          상품이 없어요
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
