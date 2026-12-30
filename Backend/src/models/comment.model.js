const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    taskId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "task",
        required : true
    },
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true 
    },
    description : {
        type : String,
        required : true,
        trim : true,
        maxLength : 1000
    }
}, {timestamps : true});

const commentModel = mongoose.model("comment", commentSchema);

module.exports = commentModel;