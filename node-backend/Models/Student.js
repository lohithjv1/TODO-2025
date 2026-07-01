const mongoose=require("mongoose");
const StudentScheme= new mongoose.Schema(
    {
        name:{
            type:String,
            required:true
        },

        age:{
            type:Number,
            required:true
        },
        course:{
            type:String,
            required:true
        },

        phno:{
            type:Number,
            required:true
        },

        city:{
            type:String,
            required:true
        }
    },
    {timestamps:true}
);

module.exports=mongoose.model("student",StudentScheme);

