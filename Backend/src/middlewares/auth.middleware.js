const jwt=require("jsonwebtoken")
const tokenblacklistmodel=require("../models/blacklist.model")


async function authUser(req,res,next){
    const token=req.cookies.token

    if(!token){
        return res.status(401).json({
            Message:"Token not provided"
        })
    }
    const istokenBlackListed=await tokenblacklistmodel.findOne({token})

    if(istokenBlackListed){
        return res.status(401).json({
            message:"token is blacklisted"

        })
    }

    try{
   const decoded= jwt.verify(token,process.env.JWT_Secret)

   req.user=decoded
   next()
    }
    catch(err){
        return res.status(401).json({
            Message:"invalid token",

        })
    }

}

module.exports={authUser}