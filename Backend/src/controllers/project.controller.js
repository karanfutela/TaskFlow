const projectModel = require("../models/project.model");
const taskModel = require("../models/task.model");
const commentModel = require("../models/comment.model");
const activityModel = require("../models/activity.model");
const notifModel = require("../models/notification.model");
const {logActivity} = require("../utils/logActivity");
const mongoose = require("mongoose");

async function createProject(req, res) {
    const { name, description } = req.body;
    const ownerId = req.user.id;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Project name is required!"
        });
    }

    try {
        const project = await projectModel.create({
            name: name.trim(),
            description,
            owner: ownerId,
            members: [
                {
                    user: ownerId,
                    role: "leader"
                }
            ]
        });

        try{
            await logActivity({
                projectId : project._id,
                performedBy : ownerId,
                action : "PROJECT_CREATED",
                entityType : "project",
                entityId : project._id,
                details : `Created project : ${project.name}`
            });
        }catch(err){
            console.error("Can't create activity log!", err);
        }

        return res.status(201).json({
            message: "Project created successfully!",
            project
        });

    } catch (err) {
        console.error("Failed to create project:", err);
        return res.status(500).json({
            message: "Please try again!"
        });
    }
}

async function getAllProjects(req, res){
    const ownerId = req.user.id;
    try{
        const projects = await projectModel.find({
            "members.user": ownerId
        });

        return res.status(200).json({
            message: "Projects fetched successfully",
            projects
        })
    }catch(err){
        console.error("Failed to fetch projects!", err);
        return res.status(500).json({message: "Failed to fetch projects, try again later!"});
    }
    
}

async function getProjectDetails(req, res) {
    const projectId = req.params.projectId;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
            message: "Invalid project ID!"
        });
    }

    try {

        const project = await projectModel.findById(projectId).populate("members.user", "username email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found!"
            });
        }

        const userId = req.user.id;

        const isMember = project.members.some(
            member => member.user?._id.toString() === userId
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You don't have access to this project!"
            });
        }

        return res.status(200).json({
            message: "Project fetched successfully!",
            project
        });

    } catch (err) {
        console.error("Failed to locate project:", err);

        return res.status(500).json({
            message: "Please try again!"
        });
    }
}

async function updateProject(req, res){
    const {name, description} = req.body;
    const projectId = req.params.projectId;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
            message: "Invalid project ID!"
        });
    }

    const userId = req.user.id;

    try{
        const project = await projectModel.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found!"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString()===userId && member.role === "leader"
        );
        if(!isLeader){
            return res.status(403).json({
                message : "you don't have access to this operation!"
            });
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;
        await project.save();

        try{
            await logActivity({
                projectId : projectId,
                performedBy : userId,
                action : "PROJECT_UPDATED",
                entityType : "project",
                entityId : projectId,
                details : `Updated project : ${project.name}`
            });
        }catch(err){
            console.error("Can't create activity log!", err);
        }

        return res.status(200).json({
            message: "Project updated successfully!",
            project
        });
    }catch(err){
        console.error("Failed to update!", err);
        return res.status(500).json({message: "failed to update, please try again!"});
    }
}

async function deleteProject(req, res){
    const projectId = req.params.projectId;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({
            message : "Invalid project Id"
        });
    }

    const userId = req.user.id;

    try{
        const project = await projectModel.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found!"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString()===userId && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({
                message : "you don't have access to this operation!"
            });
        }

        const taskIds = await taskModel.find({ projectId }).distinct("_id");
        await commentModel.deleteMany({ taskId: { $in: taskIds } });
        await taskModel.deleteMany({ projectId });
        await activityModel.deleteMany({ projectId });
        await notifModel.deleteMany({ projectId });

        await projectModel.findByIdAndDelete(projectId);

        return res.status(200).json({
            message: "Project deleted successfully!"
        });
    }catch(err){
        console.error("Failed to delete!", err);
        return res.status(500).json({message: "failed to delete, please try again!"});
    }
}

module.exports = { createProject, getAllProjects, getProjectDetails, updateProject, deleteProject };