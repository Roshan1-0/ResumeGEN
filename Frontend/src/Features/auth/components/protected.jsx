import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import React from 'react'
import Loader from "../../../util/loader";

const Protected = ({children}) => {
    const {Loading,User}=useAuth()
    // const navigate=useNavigate()

if(Loading){
    return (
    <Loader/>
  );

}

if(!User){
    return <Navigate to={'/login'}/>

}

  return children
}

export default Protected