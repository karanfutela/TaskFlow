const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const commentController = require("../controllers/comment.controller");

const router = express.Router();

router.post("/:projectId/tasks/:taskId/comments", authMiddleware.authenticateUser, commentController.addComment);

router.get("/:projectId/tasks/:taskId/comments", authMiddleware.authenticateUser, commentController.getComments);

router.patch("/:projectId/tasks/:taskId/comments/:commentId", authMiddleware.authenticateUser, commentController.updateComment);

router.delete("/:projectId/tasks/:taskId/comments/:commentId", authMiddleware.authenticateUser, commentController.deleteComment);


module.exports = router;