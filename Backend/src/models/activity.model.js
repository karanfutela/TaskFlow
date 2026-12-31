const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    projectId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "project",
        required : true,
    },
    performedBy : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "user",
        required : true,
    },
    action : {
        type : String,
        required : true,
        trim : true,
        enum: [
            "PROJECT_CREATED",
            "PROJECT_UPDATED",
            "TASK_CREATED",
            "TASK_UPDATED",
            "TASK_DELETED",
            "TASK_ASSIGNED",
            "TASK_STATUS_UPDATED",
            "MEMBER_ADDED",
            "MEMBER_REMOVED",
            "MEMBER_ROLE_UPDATED",
            "COMMENT_ADDED",
            "COMMENT_UPDATED",
            "COMMENT_DELETED"
        ]
    },
    entityType : {
        type : String,
        required : true,
        trim : true,
        enum : ["project", "task", "member", "comment"],
    },
    entityId : {
        type :  mongoose.Schema.Types.ObjectId,
        refPath : "entityType",
        required : true
    },
    details : {
        type : String,
        required : true,
        trim : true,
        maxLength : 250,
    },
    metadata : {
        type : Object,
    }
},  { timestamps: { createdAt: true, updatedAt: false } });

const activityModel = mongoose.model("activity", activitySchema);

module.exports = activityModel;