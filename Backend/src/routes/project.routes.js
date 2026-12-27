const express = require("express");
const projectController = require("../controllers/project.controller")
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/", authMiddleware.authenticateUser, projectController.createProject);

router.get("/", authMiddleware.authenticateUser, projectController.getAllProjects);

router.get("/:projectId", authMiddleware.authenticateUser, projectController.getProjectDetails);

router.patch("/:projectId", authMiddleware.authenticateUser, projectController.updateProject);

router.delete("/:projectId", authMiddleware.authenticateUser, projectController.deleteProject);

module.exports = router;