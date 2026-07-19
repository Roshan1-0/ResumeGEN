 import axios from "axios"



  const api=axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials:true
 })
 export async function register({username,email,password}) {
    try{
        const response= await api.post('/api/auth/register', {
            username,email,password
        }  )
return response.data;
    }
    catch(err){
        console.log(err);
        
    }
 }


  export async function Login({email,password}) {
    try{
        const response= await api.post('/api/auth/Login',
             {email,password} 
             )
return response.data;
    }
    catch(err){
        console.log(err);
        
    }
 }



 export async function Logout() {

    try{
        const response=await api.post("/api/auth/Logout"
        )
        return  response.data
    }
    catch(err){
        console.log(err);
        
    }
    
 }
  export async function getMe() {

    try{
        const response= await api.get("/api/auth/get-me"
        )
        return response.data
    }
    catch(err){
        console.log(err);
        
    }
    
 }