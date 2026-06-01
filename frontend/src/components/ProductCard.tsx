import { Link } from 'react-router-dom'
import type { Product } from '../api/types'
import { won } from '../api/types'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-thumb">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <span>🧁</span>
        )}
      </div>
      <div className="product-body">
        <div className="product-name">{product.name}</div>
        <div className="product-desc">{product.description}</div>
        <div className="product-price">{won(product.price)}</div>
        <div className="product-stock">재고 {product.stock}개</div>
      </div>
    </Link>
  )
}
