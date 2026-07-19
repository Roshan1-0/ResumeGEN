import {React,useState} from 'react'
import { useNavigate ,Link} from 'react-router'
import { useAuth } from '../hooks/useAuth'
import Loader from '../../../util/loader';


const Register = () => {

  

  const navigate=useNavigate()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const {loading,handleRegister}=useAuth()

   const handleSubmit=async (e)=>{
    e.preventDefault()
    await handleRegister({username,email,password})
    navigate('/')
  }
 if (loading) {
  return (
    <Loader
      text="Creating your account..."
      subtext="Setting up your interview workspace"
    />
  )
}

 return (
  <main>
    <div className="form-container">
      <h1>Register</h1>
      <form  onSubmit={handleSubmit}>

         <div className="input-group">

            <label htmlFor="username">Username</label>
            <input
             onChange={(e)=>setUsername(e.target.value)}
            type="text" name="username" id="username" placeholder='enter username' />


        </div>

        <div className="input-group">

            <label htmlFor="email">Email</label>
            <input 
            onChange={(e)=> setEmail(e.target.value)}
            type="email" name="eamil" id="eamil" placeholder='enter email' />


        </div>
        <div className="input-group">

            <label htmlFor="password">Password</label>
            <input 
            onChange={(e)=>setPassword(e.target.value)}
            type="password" id='password' name='password' placeholder='enter password' />

 

        </div>

      <button className='button primary-button'>Register</button>

      </form>
      <p>Already have an account? <Link to={"/Login"}>LogIn</Link></p>
    </div>
  </main>
  )
}

export default Register