const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    title : {
        type : String,
        trim : true,
        required : true,
        maxLength : 100
    },
    description : {
        type : String,
        maxLength : 500,
        trim: true
    },
    projectId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "project",
        required : true
    },
    assignedTo : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true
    },
    createdBy : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true
    },
    status : {
        type : String,
        trim : true,
        enum : ["ToDo", "In Progress", "Completed"],
        default : "ToDo"
    },
    priority : {
        type : String,
        enum : ["low", "medium", "high"],
        default : "medium",
        trim : true
    },
    dueDate : {
        type : Date
    }
}, {timestamps : true});

const taskModel = mongoose.model("task", taskSchema);

module.exports = taskModel;