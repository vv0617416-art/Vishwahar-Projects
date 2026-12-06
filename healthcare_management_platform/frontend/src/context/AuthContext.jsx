
import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    setLoading(true)

    try {
      const response = await api.post('/authservice/auth/login', {
        email,
        password,
      })

      const { access_token, user } = response.data

      localStorage.setItem('token', access_token)
      localStorage.setItem('user', JSON.stringify(user))

      setUser(user)

      return user
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData) => {
    const response = await api.post(
      '/authservice/auth/register',
      userData
    )

    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
