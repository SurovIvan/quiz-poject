import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { getMe, login as loginRequest, register as registerRequest } from '../api/auth.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('quiz_token'))
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const res = await getMe()
      if (res?.success) {
        setUser(res.data)
      }
    } catch (err) {
      console.error(err)
      localStorage.removeItem('quiz_token')
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (payload) => {
    try {
      const res = await loginRequest(payload)
      if (res?.success && res?.data?.token) {
        localStorage.setItem('quiz_token', res.data.token)
        setToken(res.data.token)
        setUser(res.data.user)
        toast.success('Успешный вход')
        return true
      }
      toast.error(res?.message || 'Ошибка входа')
    } catch (err) {
      toast.error('Ошибка входа')
      console.error(err)
    }
    return false
  }

  const register = async (payload) => {
    try {
      const res = await registerRequest(payload)
      if (res?.success && res?.data?.token) {
        localStorage.setItem('quiz_token', res.data.token)
        setToken(res.data.token)
        setUser(res.data.user)
        toast.success('Регистрация успешна')
        return true
      }
      toast.error(res?.message || 'Ошибка регистрации')
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Ошибка регистрации'
      toast.error(message)
      console.error(err)
    }
    return false
  }

  const logout = () => {
    localStorage.removeItem('quiz_token')
    setToken(null)
    setUser(null)
    toast('Вы вышли из системы')
  }

  const value = useMemo(() => ({
    user,
    token,
    loading,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout,
    refreshUser,
  }), [user, token, loading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
