const userModel=require("../models/user.model")
const bcrypt=require("bcryptjs")
const jwt=require("jsonwebtoken")
const tokenblacklistmodel=require("../models/blacklist.model")

async function registerUserController(req,res){
     
    const {username,email,password} = req.body

    if(!username || !email || !password){
        return res.status(400).json({
            message:"Please provide username,email,password"
        })
    }

    const isUserAlreadyExists=await userModel.findOne({ 
        $or: [{username},{email}]
    })
    if (isUserAlreadyExists){
        return res.status(400).json({
            message:"Account already exists with same username or email"
        })
    }
    const hash=await bcrypt.hash(password,10)

    const user= await userModel.create({
        username,email,
        password:hash
    })
    const token=jwt.sign({
        id:user._id,
        username:user.username
    },
process.env.JWT_Secret,
{
    expiresIn:"1d"
})
res.cookie("token",token)
res.status(201).json({
    message:"User registered successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email

    }
})

}
async function loginUserController(req,res) {
        const {email,password}=req.body
        const user=await userModel.findOne({email})

        if(!user){
            return res.status(400).json({
                message:"invalid email or password"
            })
        }

        const isPasswordValid =await bcrypt.compare(password,user.password)

        if (!isPasswordValid){
            return res.status(400).json({
                message:"invalid email or password"})
        }
   const token=jwt.sign({
        id:user._id,
        username:user.username
    },
process.env.JWT_Secret,
{
    expiresIn:"1d"
})
res.cookie("token",token)
res.status(200).json({
    message:"user login succesfull",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }

})
}
async function logoutUserController(req,res) {

    const token=req.cookies.token

    if(token){
        await tokenblacklistmodel.create({token})

    }
    res.clearCookie("token")

    res.status(200).json({
        message:"user logged out succesfully"
    })
    
}

async function getmecontroller(req,res){
    const user= await userModel.findById(req.user.id)

        res.status(200).json({
            message:"data fetched successfully",
            user:{
                id:user._id,
                username:user.username,
                email:user.email
            }
        })
}


module.exports={registerUserController,loginUserController,logoutUserController,getmecontroller}