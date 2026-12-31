const projectModel = require("../models/project.model");
const taskModel = require("../models/task.model");
const { logActivity } = require("../utils/logActivity");
const {createNotification} = require("../utils/createNotification");
const mongoose = require("mongoose");
const userModel = require("../models/user.model");

async function createTask(req, res){

    const {projectId} = req.params;
    const loginUser = req.user.id;
    const {title, description, assignedTo, priority, dueDate} = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required!"
        });
    }

    if (priority && !["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({
            message: "Invalid priority!"
        });
    }   

    if (dueDate && isNaN(Date.parse(dueDate))) {
        return res.status(400).json({
            message: "Invalid due date!"
        });
    }

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({
            message : "Invalid project Id"
        });
    }

    if(!mongoose.Types.ObjectId.isValid(assignedTo)){
        return res.status(400).json({
            message : "Invalid user Id"
        });
    }

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist"
            });
        }

        const isLeader = project.members.some(
            member => member.user.toString() === loginUser && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({
                message : "Only leaders can create task!"
            });
        }

        const isUserMember = project.members.some(
            member => member.user.toString() === assignedTo
        );

        if(!isUserMember){
            return res.status(400).json({
                message : "This user can't be assigned a task for this project!"
            });
        }

        const task = await taskModel.create({
            title : title.trim(),
            description,
            projectId,
            assignedTo,
            createdBy : loginUser,
            priority,
            dueDate
        });

        try {
            await logActivity({
                projectId,
                performedBy: loginUser,
                action: "TASK_CREATED",
                entityType: "task",
                entityId: task._id,
                details: `Created task: ${task.title}`
            });
        } catch (err) {
            console.error("Activity logging failed:", err);
        }

        const assignedToUser = await userModel.findById(assignedTo);

        if (assignedToUser && assignedTo !== loginUser) {
            try {
                await createNotification({
                    recipient: assignedTo,
                    sender: loginUser,
                    projectId,
                    type: "TASK_ASSIGNED",
                    message: `You have been assigned "${task.title}" in project "${project.name}".`,
                    taskId: task._id
                });
            } catch (err) {
                console.error("Notification creation failed:", err);
            }
        }

        return res.status(201).json({
            message : "Task created successfully!",
            task
        });

    }catch(err){
        console.error("Failed to create task", err);
        return res.status(500).json({
            message : "Failed to create task!"
        });
    }
}

async function getAllTasks(req, res){
    const {projectId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({
            message : "Invalid project Id"
        });
    }

    const loginUserId = req.user.id;

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString() === loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can access all tasks!"
            });
        }

        const tasks = await taskModel.find({projectId : projectId}).sort({ createdAt: -1 });

        return res.status(200).json({
            message : "All tasks for this project!",
            tasks
        })


    }catch(err){
        console.error("Failed to fetch tasks", err);
        return res.status(500).json({
            message : "Failed to load tasks!"
        });
    }
}

async function getTaskById(req, res){
    const {projectId, taskId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(projectId)){
        return res.status(400).json({
            message : "Invalid project Id"
        });
    }

    if(!mongoose.Types.ObjectId.isValid(taskId)){
        return res.status(400).json({
            message : "Invalid task Id"
        });
    }

    const loginUserId = req.user.id;

    try{
        const project = await projectModel.findById(projectId);

        if(!project){
            return res.status(404).json({
                message : "Project doesn't exist"
            });
        }

        const isMember = project.members.some(
            member => member.user.toString() === loginUserId
        );

        if(!isMember){
            return res.status(403).json({
                message : "Only members can access tasks!"
            });
        } 

        const task = await taskModel.findOne({_id: taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "No task exists with this id!"
            });
        }

        return res.status(200).json({
                message : "Task fetched successfully!",
                task
            });
    }catch(err){
        console.error("Failed to fetch task", err);
        return res.status(500).json({
            message : "Failed to load task!"
        });
    }
}

async function updateTask(req, res) {
    const { title, description, assignedTo, status, priority, dueDate } = req.body;
    const { projectId, taskId } = req.params;
    const loginUserId = req.user.id;

    // 1. Validate IDs
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ message: "Invalid project ID!" });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({ message: "Invalid task ID!" });
    }

    // 2. Reject empty request body
    if (Object.keys(req.body).length === 0) {
        return res.status(400).json({ message: "No update data provided!" });
    }

    // 3. Validate fields only when provided
    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({ message: "Title cannot be empty!" });
    }

    if (description !== undefined &&
        (typeof description !== "string" || description.length > 500)) {
        return res.status(400).json({ message: "Invalid description!" });
    }

    if (priority !== undefined &&
        !["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({ message: "Invalid priority!" });
    }

    if (status !== undefined &&
        !["ToDo", "In Progress", "Completed"].includes(status)) {
        return res.status(400).json({ message: "Invalid status!" });
    }

    if (dueDate !== undefined && isNaN(Date.parse(dueDate))) {
        return res.status(400).json({ message: "Invalid due date!" });
    }

    if (assignedTo !== undefined &&
        !mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({ message: "Invalid assigned user ID!" });
    }

    try {
        // 4. Find project
        const project = await projectModel.findById(projectId);

        if (!project) {
            return res.status(404).json({ message: "Project not found!" });
        }

        // 5. Check whether logged-in user belongs to project
        const currentMember = project.members.find(
            member => member.user.toString() === loginUserId
        );

        if (!currentMember) {
            return res.status(403).json({ message: "You are not a member of this project!" });
        }

        // 6. Find task belonging to this project
        const task = await taskModel.findOne({
            _id: taskId,
            projectId: projectId
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found!" });
        }

        // 7. Determine permissions
        const isLeader = currentMember.role === "leader";
        const isAssignedToLoginUser =
            task.assignedTo.toString() === loginUserId;

        // 8. Members can only update status of their own assigned tasks
        if (!isLeader) {
            if (!isAssignedToLoginUser) {
                return res.status(403).json({
                    message: "You can only update tasks assigned to you!"
                });
            }

            // Reject every field except status
            const hasUnauthorizedFields = Object.keys(req.body).some(
                key => key !== "status"
            );

            if (hasUnauthorizedFields) {
                return res.status(403).json({
                    message: "Members can only update task status!"
                });
            }

            if (status === undefined) {
                return res.status(400).json({
                    message: "Please provide a status to update!"
                });
            }

            task.status = status;

            await task.save();

            try {
                await logActivity({
                    projectId,
                    performedBy: loginUserId,
                    action: "TASK_STATUS_UPDATED",
                    entityType: "task",
                    entityId: taskId,
                    details: `Updated task: ${task.title}`
                });
            } catch (err) {
                console.error("Activity logging failed:", err);
            }

            return res.status(200).json({
                message: "Task status updated successfully!",
                task
            });
        }

        // 9. Capture previous assignee
        const previousAssigneeId = task.assignedTo.toString();

        const isReassigned = assignedTo !== undefined && assignedTo.toString() !== previousAssigneeId;

        // 10. Leaders can reassign tasks, but only to project members
        if (assignedTo !== undefined) {
            const isAssignedMember = project.members.some(
                member => member.user.toString() === assignedTo
            );

            if (!isAssignedMember) {
                return res.status(400).json({
                    message: "Assigned user must be a member of this project!"
                });
            }

            task.assignedTo = assignedTo;
        }

        // 11. Update remaining fields
        if (title !== undefined) task.title = title.trim();
        if (description !== undefined) task.description = description.trim();
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate;
        if (status !== undefined) task.status = status;

        // Save everything once
        await task.save();

        // 12. Activity logging
        try {
            await logActivity({
                projectId,
                performedBy: loginUserId,
                action: isReassigned ? "TASK_ASSIGNED" : "TASK_UPDATED",
                entityType: "task",
                entityId: taskId,
                details: isReassigned
                    ? `Reassigned task: ${task.title}`
                    : `Updated task: ${task.title}`
            });
        } catch (err) {
            console.error("Activity logging failed:", err);
        }

        // 13. Notify new assignee only if assignment actually changed
        if (isReassigned && assignedTo !== loginUserId) {
            try {
                await createNotification({
                    recipient: assignedTo,
                    sender: loginUserId,
                    projectId,
                    type: "TASK_REASSIGNED",
                    message: `You have been assigned "${task.title}" in project "${project.name}".`,
                    taskId: task._id
                });
            } catch (err) {
                console.error("Notification creation failed:", err);
            }
        }

        return res.status(200).json({
            message: "Task updated successfully!",
            task
        });

    } catch (err) {
        console.error("Can't update task:", err);

        return res.status(500).json({
            message: "Can't update task, try again!"
        });
    }
}

async function deleteTask(req, res){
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

        const isLeader = project.members.some(
            member => member.user.toString()===loginUserId && member.role === "leader"
        );

        if(!isLeader){
            return res.status(403).json({
                message : "Only leaders can remove a task!"
            });
        }

        const task = await taskModel.findOne({_id : taskId, projectId : projectId});

        if(!task){
            return res.status(404).json({
                message : "Task doesn't exist in the project!"
            });
        }


        try {
            await logActivity({
                projectId,
                performedBy: loginUserId,
                action: "TASK_DELETED",
                entityType: "task",
                entityId: taskId,
                details: `Deleted task: ${task.title}`
            });
        } catch (err) {
            console.error("Activity logging failed:", err);
        }

         await taskModel.findByIdAndDelete(taskId);

        return res.status(200).json({
            message: "Task deleted successfully!"
        });

    }catch(err){
        console.error("Failed to delete task!", err);
        return res.status(500).json({
            message : "Unable to delete at the moment, try again later!"
        });
    }
}

module.exports = {createTask, getAllTasks,getTaskById, updateTask, deleteTask};