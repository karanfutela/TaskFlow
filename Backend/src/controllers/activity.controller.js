const mongoose = require("mongoose");
const activityModel = require("../models/activity.model");
const projectModel = require("../models/project.model");

async function getActivity(req, res){
    const {projectId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({
            message : "Invalid project Id"
        });
    }

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exists!"
            });
        }

        const loginUserId = req.user.id;

        const isMember = project.members.some(
            member => member.user.toString()===loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message:"Only project members can see the logs!"
            });
        }

        const activities = await activityModel.find({projectId}).sort({createdAt : -1}).populate("performedBy", "username").limit(50);

        if(activities.length === 0){
            return res.status(200).json({
                message : "No aactivity logs in this project!"
            });
        }

        return res.status(200).json({
            message : "Log activities fetched successfully!",
            activities
        });
    }catch(err){
        console.error("Failed to fetch activity", err);
        return res.status(500).json({
            message : "Can't fetch activity logs at the moment, try again later!"
        });
    }
}

module.exports = {getActivity};