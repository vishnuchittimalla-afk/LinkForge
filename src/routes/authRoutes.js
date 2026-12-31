
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} = require("../controllers/authController");

const asyncHandler = require("../middleware/asyncHandler");
const authenticate = require("../middleware/authMiddleware");

const {
    authLimiter
} = require("../middleware/rateLimiter");

router.post(
    "/register",
    authLimiter,
    asyncHandler(registerUser)
);

router.post(
    "/login",
    authLimiter,
    asyncHandler(loginUser)
);

router.post("/logout", logoutUser);

router.get(
    "/me",
    authenticate,
    asyncHandler(getCurrentUser)
);

module.exports = router;
