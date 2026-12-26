const express = require("express");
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

module.exports = router;