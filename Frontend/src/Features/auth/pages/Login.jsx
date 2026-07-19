import React, { useState } from "react"
import "../auth.form.scss"
import {
  useNavigate,
  Link
} from "react-router"

import { useAuth } from "../hooks/useAuth"
import Loader from "../../../util/loader"

const Login = () => {
  const navigate = useNavigate()

  const {
    Loading,
    handleLogin
  } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async e => {
    e.preventDefault()
    setError("")

    try {
      await handleLogin({
        email,
        password
      })

      navigate("/", {
        replace: true
      })
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Invalid email or password"
      )
    }
  }

  if (Loading) {
    return (
      <Loader
        text="Signing you in..."
        subtext="Verifying your account details"
      />
    )
  }

  return (
    <main>
      <div className="form-container">
        <h1>Login</h1>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">
              Email
            </label>

            <input
              value={email}
              onChange={e =>
                setEmail(e.target.value)
              }
              type="email"
              name="email"
              id="email"
              placeholder="Enter email"
              autoComplete="email"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              value={password}
              onChange={e =>
                setPassword(e.target.value)
              }
              type="password"
              id="password"
              name="password"
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p
              className="error-message"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="button primary-button"
            disabled={Loading}
          >
            Login
          </button>
        </form>

        <p>
          Don&apos;t have an account?{" "}
          <Link to="/register">
            Register
          </Link>
        </p>
      </div>
    </main>
  )
}

export default Login