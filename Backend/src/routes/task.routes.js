const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const taskController = require("../controllers/task.controller");

const router = express.Router();

router.post("/:projectId/tasks", authMiddleware.authenticateUser, taskController.createTask);

router.get("/:projectId/tasks", authMiddleware.authenticateUser, taskController.getAllTasks);

router.get("/:projectId/tasks/:taskId", authMiddleware.authenticateUser, taskController.getTaskById);

router.patch("/:projectId/tasks/:taskId", authMiddleware.authenticateUser, taskController.updateTask);

router.delete("/:projectId/tasks/:taskId", authMiddleware.authenticateUser, taskController.deleteTask);

module.exports = router;