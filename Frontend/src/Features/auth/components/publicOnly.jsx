import {
  Navigate
} from "react-router"

import { useAuth } from "../hooks/useAuth"
import Loader from "../../../util/loader"

const PublicOnly = ({ children }) => {
  const {
    User,
    Loading
  } = useAuth()

  if (Loading) {
    return (
      <Loader
        text="Checking your session..."
      />
    )
  }

  if (User) {
    return (
      <Navigate
        to="/"
        replace
      />
    )
  }

  return children
}

export default PublicOnly