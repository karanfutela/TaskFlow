const express = require("express");
const userModel = require("../models/user.model");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validationRules = require("../middlewares/validation.middleware");
const router = express.Router();

//calling register api
router.post("/register", validationRules.registerUserValidationRules, authController.registerUser);

//calling login api
router.post("/login", authController.loginUser);

//calling logout api
router.post("/logout", authMiddleware.authenticateUser, authController.logoutUser);

router.get("/me", authMiddleware.authenticateUser, async (req, res) => {
  const user = await userModel.findById(req.user.id).select("username email");
  if (!user) return res.status(401).json({ message: "Unauthorized!" });
  res.json({ user: { id: user._id, username: user.username, email: user.email } });
});

module.exports = router;