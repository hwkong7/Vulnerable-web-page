import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import client from './client'

export interface User {
  id: number
  username: string
  password?: string
  email?: string | null
  role: string
  balance: number
  token?: string
}

export interface SignupInput {
  username: string
  password: string
  email?: string
  role?: string
  balance?: number
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<User>
  signup: (data: SignupInput) => Promise<User>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await client.get<User>('/api/auth/me')
      setUser(res.data)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(
    async (username: string, password: string) => {
      const res = await client.post<User>('/api/auth/login', { username, password })
      await refresh()
      return res.data
    },
    [refresh],
  )

  const signup = useCallback(
    async (data: SignupInput) => {
      const res = await client.post<User>('/api/auth/signup', data)
      await refresh()
      return res.data
    },
    [refresh],
  )

  const logout = useCallback(async () => {
    await client.post('/api/auth/logout')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
