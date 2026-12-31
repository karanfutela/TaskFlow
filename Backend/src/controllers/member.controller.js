const projectModel = require("../models/project.model");
const userModel = require("../models/user.model");
const {logActivity} = require("../utils/logActivity")
const {createNotification} = require("../utils/createNotification");
const mongoose = require("mongoose");

async function addMember(req, res){

    const {projectId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({message: "Invalid project id!"});
    }

    const loginUser = req.user.id;
    const { email } = req.body;
    if (typeof email !== "string") return res.status(400).json({ message: "Email is required!" });

    if(!mongoose.Types.ObjectId.isValid(userId)){
        return res.status(400).json({message: "Invalid user Id"});
    }

    try{

        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({message: "Project not found!"});
        }

        const isLeader = project.members.some(
            member => member.user.toString() === loginUser && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({message : "You dont have access to this operation!"});
        }

        const targetUser = await userModel.findOne({email : email.trim().toLowerCase()});

        if(!targetUser){
            return res.status(404).json({message : "This user is uregistered"});
        }

        const userId = targetUser._id;
        
        const alreadyMember = project.members.some(
            member => member.user.toString() === userId
        );

        if(alreadyMember){
            return res.status(409).json({message: "User is already the member of this project!"});
        }

        project.members.push({
            user : userId,
            role : "member"
        });

        await project.save();

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUser,
                action : "MEMBER_ADDED",
                entityType : "member",
                entityId : userId,
                details : `Added member : ${targetUser.username}`
            });

        }catch(err){
            console.error("Activity logging failed!", err);
        }

        try{
            await createNotification({
                recipient : userId,
                sender : loginUser,
                projectId : projectId,
                type : "MEMBER_ADDED",
                message : ` ${targetUser.username}, You have been added to the project ${project.name}`
            });
        }catch(err){
            console.error("Notification creation failed!", err);
        }

        return res.status(201).json({message: "User added to project successfully!"});

    }catch(err){
        console.error("Failed to add member", err);
        return res.status(500).json({message: "Can't add member"});
    }
}

async function updateMember(req, res){
    const {projectId, userId} = req.params;
    const { role: targetRole } = req.body;
    const loginUser = req.user.id;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({message: "Invalid project id!"});
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
            message: "Invalid user ID!"
        });
    }

    if(targetRole !== "member" && targetRole !== "leader"){
        return res.status(400).json({
            message : "Invalid required role!"
        });
    }

    try{

        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Can't find project!"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString() === loginUser && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({
                message:  "You don't have access to this operation!"
            });
        }

        const targetMember = project.members.find(
            member => member.user.toString() === userId
        );

        if(!targetMember){
            return res.status(404).json({
                message : "User is not the member of this project!"
            });
        }

        if(targetMember.role === targetRole){
            return res.status(400).json({
                message : `User is already ${targetRole}!`  
            })
        }

        const leaders = project.members.filter(
            member => member.role === "leader"
        );

        if(leaders.length === 1 && targetMember.role === "leader" && targetRole === "member"){
            return res.status(400).json({
                message : "Can't demote the last leader!"
            });
        }

        if (project.owner.toString() === userId && targetRole === "member") {
            return res.status(403).json({
                message: "Project owner cannot be demoted!"
            });
        }

        targetMember.role = targetRole;
        await project.save();

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUser,
                action : "MEMBER_ROLE_UPDATED",
                entityType : "member",
                entityId : userId,
                details : `Updated member role to ${targetRole}`
            });

        }catch(err){
            console.error("Activity logging failed!", err);
        }

        return res.status(200).json({
            message : "Role updated successfully!"
        });

    }catch(err){
        console.error("Failed to update the member", err);
        return res.status(500).json({
            message : "Failed to update the member!"
        });
    }
}

async function removeMember(req, res){
    const {projectId, userId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({message: "Invalid project id!"});
    }

    if(!mongoose.Types.ObjectId.isValid(userId)){
        return res.status(400).json({message: "Invalid user id!"});
    }

    const loginUserId = req.user.id;

    try{

        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({message: "Project not found!"});
        }

        const isLeader = project.members.some(
            member => member.user.toString() === loginUserId && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({message : "You dont have access to this operation!"});
        }

        const isMember = project.members.some(
            member=> member.user.toString() === userId
        );

        if(!isMember){
            return res.status(404).json({
                message: "User is not a member of this project!"
            });
        }

        const leaders = project.members.filter(
            member => member.role === "leader"
        );

        const isMemberLeader = project.members.some(
            member => member.user.toString() === userId && member.role === "leader"
        );

        if (leaders.length === 1 && isMemberLeader){
            return res.status(400).json({
                message : "Can't remove the last leader of project!"
            });
        } 

        if (project.owner.toString() === userId) {
            return res.status(403).json({
                message: "Project owner cannot be removed!"
            });
        }

        const targetUser = await userModel.findById(userId);

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        project.members.pull({ user: userId });
        await project.save();

        try{
            await logActivity({
                projectId : projectId,
                performedBy : loginUserId,
                action : "MEMBER_REMOVED",
                entityType : "member",
                entityId : userId,
                details : `Removed member : ${targetUser.username}`
            });

        }catch(err){
            console.error("Activity logging failed!", err);
        }

        return res.status(200).json({
            message: "Member removed successfully!"
        });

    }catch(err) {
        console.error("Failed to remove member:", err);
        return res.status(500).json({
            message: "Can't remove member"
        });
    }
}

module.exports = {addMember, updateMember, removeMember};