const notifModel = require("../models/notification.model");
const mongoose = require("mongoose");

async function getNotifications(req, res){
    const loginUserId = req.user.id;

    try{
        const notifications = await notifModel
        .find({ recipient: loginUserId })
        .sort({ createdAt: -1 })
        .populate("sender", "username")
        .populate("projectId", "name")
        .populate("taskId", "title")
        .limit(50);

        return res.status(200).json({
            message: notifications.length === 0
                ? "No notifications for this user!"
                : "Notifications fetched successfully!",
            notifications
        });
    }catch(err){
        console.error("Failed dto fetch notifications", err);
        return res.status(500).json({
            message : "Unable to get notifications!"
        });
    }
}

async function markNotifAsRead(req, res){
    const {notifId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(notifId)){
        return res.status(400).json({
            message : "Invalid notification Id!"
        });
    }

    const loginUserId = req.user.id;

    try{
        const notification = await notifModel.findOne({_id : notifId, recipient : loginUserId});

        if(!notification){
            return res.status(404).json({
                message : "Notification doesn't exist!"
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            message : "Notification marked as read!",
            notification
        })

    }catch(err){
        console.error("Can't read notification", err);
        return res.status(500).json({
            message : "Unable to read notification!"
        });
    }
}

async function markAllNotifAsRead(req, res) {
    const loginUserId = req.user.id;

    try {
        const result = await notifModel.updateMany(
            {
                recipient: loginUserId,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            message: "All notifications marked as read!",
            updatedCount: result.modifiedCount
        });

    } catch (err) {
        console.error("Failed to mark notifications:", err);

        return res.status(500).json({
            message: "Can't mark notifications as read!"
        });
    }
}

async function deleteNotif(req, res){
    const {notifId} = req.params;

    const loginUserId = req.user.id;

    if(!mongoose.Types.ObjectId.isValid(notifId)){
        return res.status(400).json({
            message : "Invalid notification Id"
        });
    }

    try{
        await notifModel.findOneAndDelete({_id : notifId, recipient : loginUserId});

        return res.status(200).json({
            message : "Notification deleted successfully!"
        });
    }catch(err){
        console.error("Failed to delete notification", err);
        return res.status(500).json({
            message : "Failed to delete notification"
        });
    }

}

module.exports = {getNotifications, markNotifAsRead, markAllNotifAsRead, deleteNotif};