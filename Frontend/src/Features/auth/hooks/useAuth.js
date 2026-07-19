import { useContext } from "react"
import { AuthContext } from "../auth.context"
import {
  Login,
  register,
  Logout
} from "../services/auth.api"

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    )
  }

  const {
    User,
    setUser,
    Loading,
    setLoading
  } = context

  const handleLogin = async ({
    email,
    password
  }) => {
    try {
      setLoading(true)

      const data = await Login({
        email,
        password
      })

      if (!data?.user) {
        throw new Error(
          "User information was not returned"
        )
      }

      setUser(data.user)

      return data.user
    } catch (error) {
      setUser(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async ({
    username,
    email,
    password
  }) => {
    try {
      setLoading(true)

      const data = await register({
        username,
        email,
        password
      })

      if (!data?.user) {
        throw new Error(
          "User information was not returned"
        )
      }

      setUser(data.user)

      return data.user
    } catch (error) {
      setUser(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      setLoading(true)
      await Logout()
      setUser(null)
    } catch (error) {
      console.error(error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  return {
    User,
    Loading,
    handleLogin,
    handleLogout,
    handleRegister
  }
}