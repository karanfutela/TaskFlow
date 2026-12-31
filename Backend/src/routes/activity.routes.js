const express = require("express");
const activityController = require("../controllers/activity.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();

router.get("/:projectId/activities", authMiddleware.authenticateUser, activityController.getActivity);


module.exports = router;