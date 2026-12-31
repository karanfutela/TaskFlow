const commentModel = require("../models/comment.model");
const projectModel = require("../models/project.model");
const taskModel = require("../models/task.model");
const {logActivity} = require("../utils/logActivity");
const {createNotification} = require("../utils/createNotification");
const mongoose = require("mongoose");

async function addComment(req, res){
    const {projectId, taskId} = req.params;
    const {description} = req.body;

    if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
            message: "Comment description is required!"
        });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ message: "Invalid project ID!" });
    }
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({ message: "Invalid task ID!" });
    }

    const loginUserId = req.user.id;

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist!"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString()===loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can comment!"
            });
        }

        const task = await taskModel.findOne({_id : taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "Task doesn't exist in the project!"
            });
        }

        const comment = await commentModel.create({
            taskId,
            description : description.trim(),
            userId : loginUserId
        });

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUserId,
                action : "COMMENT_ADDED",
                entityType : "comment",
                entityId : comment._id,
                details: `Added a comment to task: ${task.title}`
            });
        
        }catch(err){
            console.error("Activity logging failed!", err);
        }

        if (task.assignedTo.toString() !== loginUserId) {
            try {
                await createNotification({
                    recipient: task.assignedTo,
                    sender: loginUserId,
                    projectId,
                    type: "COMMENT_ADDED",
                    message: `A new comment was added to your task "${task.title}".`,
                    taskId
                });
            } catch (err) {
                console.error("Notification creation failed:", err);
            }
        }

        return res.status(201).json({
            message : "Comment created successfully!",
            comment
        });

    }catch(err){
        console.error("Failed to create comment!", err);
        return res.status(500).json({
            message : "Unable to create comment at this time, try again later!"
        });
    }
}

async function getComments(req, res){
    const { projectId, taskId } = req.params;
    const loginUserId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ message: "Invalid project ID!" });
    }
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({ message: "Invalid task ID!" });
    }

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist!"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString()===loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can access comments!"
            });
        }

        const task = await taskModel.findOne({_id : taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "Task doesn't exist in the project!"
            });
        }

        const comments = await commentModel.find({taskId}).sort({ createdAt: -1 }).populate("userId", "username");

        return res.status(200).json({
            message : "Comments fetched successfully!",
            comments
        })
    }catch(err){
        console.error("Failed to fetch comments!", err);
        return res.status(500).json({
            message : "Unable to access comments at this time, try again later!"
        });
    }

}

async function updateComment(req, res){
    const {description} =  req.body;
    const { projectId, taskId, commentId } = req.params;
    const loginUserId = req.user.id;

    if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
            message: "Comment description is required!"
        });
    }
    
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ message: "Invalid project ID!" });
    }
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({ message: "Invalid task ID!" });
    }

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID!" });
    }

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist!"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString()===loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can access comments!"
            });
        }

        const task = await taskModel.findOne({_id : taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "Task doesn't exist in the project!"
            });
        }

        const comment = await commentModel.findOne({_id : commentId, taskId : taskId});

        if(!comment){
            return res.status(404).json({
                message : "Comment doesn't exist in the task!"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString()===loginUserId && member.role === "leader"
        );

        if (comment.userId.toString() !== loginUserId && !isLeader) {
            return res.status(403).json({
                message: "you dont't have access to this operation!"
            });
        }

        comment.description = description.trim();
        
        await comment.save();

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUserId,
                action : "COMMENT_UPDATED",
                entityType : "comment",
                entityId : commentId,
                details: `Updated a comment on task: ${task.title}`
            });
        
        }catch(err){
            console.error("Activity logging failed!", err);
        }

        return res.status(200).json({
            message : "Comment updated successfully!",
            comment
        });

    }catch(err){
        console.error("Failed to update comment", err);
        return res.status(500).json({
            message : "Unable to update, try again later!"
        });
    }
}

async function deleteComment(req, res){
    const { projectId, taskId, commentId } = req.params;
    const loginUserId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ message: "Invalid project ID!" });
    }
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({ message: "Invalid task ID!" });
    }

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        return res.status(400).json({ message: "Invalid comment ID!" });
    }

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist!"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString()===loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can access comments!"
            });
        }

        const task = await taskModel.findOne({_id : taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "Task doesn't exist in the project!"
            });
        }

        const comment = await commentModel.findOne({_id : commentId, taskId : taskId});

        if(!comment){
            return res.status(404).json({
                message : "Comment doesn't exist in the task!"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString()===loginUserId && member.role === "leader"
        );

        if (comment.userId.toString() !== loginUserId && !isLeader) {
            return res.status(403).json({
                message: "you dont't have access to this operation!"
            });
        }

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUserId,
                action : "COMMENT_DELETED",
                entityType : "comment",
                entityId : commentId,
                details: `Deleted a comment on task: ${task.title}`
            });
        
        }catch(err){
            console.error("Activity logging failed!", err);
        }

        await comment.deleteOne();

        return res.status(200).json({
            message : "Comment deleted successfully!",
            comment
        });

    }catch(err){
        console.error("Failed to delete comment", err);
        return res.status(500).json({
            message : "Unable to delete, try again later!"
        });
    }
}

module.exports = {addComment, getComments, updateComment, deleteComment};