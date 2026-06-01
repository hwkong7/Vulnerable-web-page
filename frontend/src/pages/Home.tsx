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
    // Retry once on a transient failure (free-tier cold start) so the product
    // list doesn't intermittently render empty.
    const fetchProducts = (retry: number) => {
      client
        .get<Product[]>('/api/products', { params: q ? { q } : {} })
        .then((res) => {
          if (active) {
            setProducts(res.data)
            setLoading(false)
          }
        })
        .catch(() => {
          if (!active) return
          if (retry > 0) {
            setTimeout(() => fetchProducts(retry - 1), 1500)
          } else {
            setLoading(false)
          }
        })
    }
    fetchProducts(1)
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
