const notifModel = require("../models/notification.model");

async function createNotification({recipient, sender, projectId, type, message, taskId, isRead}){
    try{
        const notification = await notifModel.create({
            recipient,
            sender,
            projectId,
            type,
            message,
            taskId,
            isRead
        });

        return notification;
    }catch(err){
        console.error("Can't create notification!", err);
        throw err;
    }
}

module.exports = {createNotification};