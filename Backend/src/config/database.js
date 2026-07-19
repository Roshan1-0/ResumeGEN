const mongoose=require("mongoose")


async function connectToDb(){
    try{
   await mongoose.connect(process.env.Mongo_URI)
   console.log("connected to databsase")
   }
   catch(err){

    console.log(err)
   }

}
module.exports=connectToDb