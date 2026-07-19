const {Router}=require('express')
const authController=require("../controllers/auth.controller")

const authMiddleware= require("../middlewares/auth.middleware")

const authRouter=Router()

authRouter.post("/register",authController.registerUserController)  

/**
 * @route post  /api/auth/login
 *@description to login user 
 */

 authRouter.post("/login",authController.loginUserController)

/**
 * @route logout
 * @description token blacklistiinggg
 */

authRouter.get("/logout",authController.logoutUserController)

/**
 * @description get details about mysself
 */

authRouter.get("/get-me",authMiddleware.authUser,authController.getmecontroller)

module.exports=authRouter
