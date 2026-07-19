 const mongoose=require('mongoose');

 /**
  * job description schema:String
  * resume text :String
  * self description:String
  * 
  * - matchScore:Number
  * 
  * technical questions:
  * [{
  *     question:"",
  *     intention:"",
  *     answer:""
  * }]
  * behavioral questions: [{
  *     question:"",
  *     intention:"",
  *     answer:""
  * }]
  * skill gaps :[{
    * skill:"",
    * severity:"",
    * enum:["low","middle","high"]
  * 
  * }]
  * preparation plan:
  * [{
  *     day:Number,
  *     focus:String,
  *     task:[String]
  * }]
  * 
  */

const behavioralQuestionsSchema= new mongoose.Schema({
    question:{
        type:String,
        required:[true,"technical questions required"]
    },
    intention:{
        type:String,
        required:[true,"intention is required"],
    },

    answer:{
        type:String,
        required:[true,"Answer is required"]
    }

},{
    _id:false
}
)

const skillGapSchema=new mongoose.Schema({
    skills:{
        type:String,
        require:[true,"skills are required"]
    },
    severity:{
        type:String,
        enum:["low","medium","high"],
        required:[true,"Severity is required"]
    }
},{
    _id:false
})

const preparationPlanSchema =new mongoose.Schema({
    day:{
        type:String,
        required:[true,"Day is required"]
    },
    focus:{
        type:String,
        required:[true,"focus is required"]
    },

    tasks:[{
        type:String,
        required:[true,"task is required"]
    }]


})

const technicalQuestionsSchema= new mongoose.Schema({
    question:{
        type:String,
        required:[true,"technical questions required"]
    },
    intention:{
        type:String,
        required:[true,"intention is required"],
    },

    answer:{
        type:String,
        required:[true,"Answer is required"]
    }

},{
    _id:false
}
)


 const interviewReportSchema= new mongoose.Schema({
    jobDescription:{
        type:String,
        required:[true,"job description is required"]
    },
    resume:{
        type:String
    },

    selfDescription:{
        type:String,
    },

    matchScore:{
        type:Number,
        min:0,
        max:100,
    },
    technicalQuestions:[technicalQuestionsSchema],
    behavioralQuestions:[behavioralQuestionsSchema],
    skillGaps:[skillGapSchema],
    preparationPlan:[preparationPlanSchema],
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"

    },
     title: {
        type: String,
        required: [ true, "Job title is required" ]
    }
},{
    timestamps:true,
}

)

const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

module.exports = interviewReportModel;