require("dotenv").config    ();
const app= require("./src/app");
const connectTODb=require("./src/config/database");
// const{resume,selfDescription,jobDescription}=require("./src/service/temp")
const generateInterviewReport=require("./src/service/ai.service")
// const invokeGeminiAi=require('./src/service/ai.service')

connectTODb();

// invokeGeminiAi()

app.listen(3000,()=>{
    console.log("server is running");
    }
)

