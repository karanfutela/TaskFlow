const activityModel = require("../models/activity.model");

async function logActivity({
    projectId,
    performedBy,
    action,
    entityType,
    entityId,
    details,
    metadata
}) {
    try {
        const activityLog = await activityModel.create({
            projectId,
            performedBy,
            action,
            entityType,
            entityId,
            details,
            metadata
        });

        return activityLog;

    } catch (err) {
        console.error("Can't create activity log!", err);
        throw err;
    }
}

module.exports = { logActivity };
