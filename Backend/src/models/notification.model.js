const mongoose = require("mongoose");

const notifSchema = new mongoose.Schema({
    recipient : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true
    },
    sender : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true
    },
    projectId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "project",
        required : true
    },
    type : {
        type : String,
        enum : ["MEMBER_ADDED", "TASK_ASSIGNED", "TASK_REASSIGNED", "COMMENT_ADDED"],
        required : true
    },
    message : {
        type : String,
        trim : true,
        required : true,
        maxLength : 200
    },
    taskId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "task",
    },
    isRead : {
        type : Boolean,
        default : false
    }
}, {timestamps : true});

const notifModel = mongoose.model("notification", notifSchema);

module.exports = notifModel;