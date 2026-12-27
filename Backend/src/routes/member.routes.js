const express = require("express");
const memberController = require("../controllers/member.controller")
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/:projectId/members", authMiddleware.authenticateUser, memberController.addMember);

router.patch("/:projectId/members/:userId", authMiddleware.authenticateUser, memberController.updateMember);

router.delete("/:projectId/members/:userId", authMiddleware.authenticateUser, memberController.removeMember);

module.exports = router;