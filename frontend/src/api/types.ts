export interface Product {
  id: number
  name: string
  description: string
  price: number
  image: string
  stock: number
}

export interface CartItem extends Product {
  item_id: number
  quantity: number
}

export interface Review {
  id: number
  product_id: number
  user_id: number
  username: string
  content: string
  created_at: string
}

export interface Order {
  id: number
  user_id: number
  total: number
  items: unknown
  status: string
  created_at: string
}

// Format an integer KRW amount like "18,000원".
export function won(amount: number | null | undefined): string {
  const n = Number(amount ?? 0)
  return `${n.toLocaleString('ko-KR')}원`
}
