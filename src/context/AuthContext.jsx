import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const role = localStorage.getItem('userRole')
    const email = localStorage.getItem('userEmail')
    const name = localStorage.getItem('userName')
    const id = localStorage.getItem('userId')
    if (role && email) {
      setUser({ role, email, name: name || email.split('@')[0], id: id || null })
    }
  }, [])

  const login = (role, email, name = null, id = null) => {
    localStorage.setItem('userRole', role)
    localStorage.setItem('userEmail', email)
    if (name) localStorage.setItem('userName', name)
    if (id) localStorage.setItem('userId', id)
    setUser({ role, email, name: name || email.split('@')[0], id })
  }

  const logout = () => {
    localStorage.removeItem('userRole')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    localStorage.removeItem('userId')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
