import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface Admin {
  id: string
  username: string
  name: string
  role: 'admin' | 'super_admin'
}

interface AuthContextType {
  admin: Admin | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock admin users (in production, this would come from an API)
const mockAdmins = [
  { id: '1', username: 'admin1', password: 'admin123', name: 'Admin One', role: 'admin' as const },
  { id: '2', username: 'admin2', password: 'admin456', name: 'Admin Two', role: 'admin' as const },
  { id: '3', username: 'superadmin', password: 'super123', name: 'Super Admin', role: 'super_admin' as const },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedAdmin = localStorage.getItem('admin')
    if (savedAdmin) {
      try {
        setAdmin(JSON.parse(savedAdmin))
      } catch (error) {
        localStorage.removeItem('admin')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string): Promise<boolean> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Find admin by username and password
    const foundAdmin = mockAdmins.find(
      a => a.username === username && a.password === password
    )

    if (foundAdmin) {
      const { password: _, ...adminData } = foundAdmin
      setAdmin(adminData as Admin)
      localStorage.setItem('admin', JSON.stringify(adminData))
      return true
    }

    return false
  }

  const logout = () => {
    setAdmin(null)
    localStorage.removeItem('admin')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ admin, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

