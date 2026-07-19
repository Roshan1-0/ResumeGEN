const mongoose=require("mongoose")

const blacklistTokenSchema=new mongoose.Schema({
    token:{
        type:String,
        required:[true,"token is required to be added to the list"]
    },
    

},
{
timestamps:true
})

const tokenblacklistmodel=mongoose.model("blacklistTokens",blacklistTokenSchema)

module.exports=tokenblacklistmodel