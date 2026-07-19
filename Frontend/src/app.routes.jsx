import {createBrowserRouter} from "react-router"
import Login from "./Features/auth/pages/Login"
import Register from "./Features/auth/pages/Register"
import Protected from './Features/auth/components/protected'
import Home from "./Features/interview/pages/Home"
import Interview from "./Features/interview/pages/Interview"

import PublicOnly from "./Features/auth/components/publicOnly"

export const router=createBrowserRouter([
        {
            path:"/login",
            element: <PublicOnly><Login/></PublicOnly>

        },
        {
            path:"/register",
            element:<PublicOnly><Register/></PublicOnly>
        },
        {
            path:"/",
            element: <Protected><Home/></Protected>
        },
         {
            path:"/interview/:interviewID",
            element: <Protected><Interview/></Protected>
        }


])