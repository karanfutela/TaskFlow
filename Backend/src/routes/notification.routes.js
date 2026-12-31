const express = require("express");
const notifController = require("../controllers/notification.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();

router.get("/", authMiddleware.authenticateUser, notifController.getNotifications);

router.patch("/:notifId", authMiddleware.authenticateUser, notifController.markNotifAsRead);

router.patch("/", authMiddleware.authenticateUser, notifController.markAllNotifAsRead);

router.delete("/:notifId", authMiddleware.authenticateUser, notifController.deleteNotif);

module.exports = router;