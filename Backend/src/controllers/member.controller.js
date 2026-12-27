const projectModel = require("../models/project.model");
const userModel = require("../models/user.model");
const mongoose = require("mongoose");

async function addMember(req, res){

    const {projectId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({message: "Invalid project id!"});
    }

    const loginUser = req.user.id;
    const {userId} = req.body;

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

        const targetUser = await userModel.findById(userId);

        if(!targetUser){
            return res.status(404).json({message : "This user is uregistered"});
        }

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

        return res.status(201).json({message: "User added to project successfully!"});
    }catch(err){
        console.error("Failed to add member", err);
        return res.status(500).json({message: "Can't add member"});
    }
}

async function updateMember(req, res){
    

    try{

    }catch(err){
        
    }
}

async function removeMember(req, res){
    

    try{

    }catch(err){
        
    }
}

module.exports = {addMember, updateMember, removeMember};