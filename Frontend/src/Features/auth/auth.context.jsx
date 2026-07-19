import {
  createContext,
  useEffect,
  useState
} from "react"

import { getMe } from "./services/auth.api"

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [User, setUser] = useState(null)
  const [Loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const data = await getMe()
        setUser(data?.user || null)
      } catch (error) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        User,
        setUser,
        Loading,
        setLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}