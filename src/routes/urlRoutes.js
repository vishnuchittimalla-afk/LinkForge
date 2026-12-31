const express = require("express");

const { shortenUrl,getUrlStats,getMyUrls,deleteUrl} = require("../controllers/urlController");
const {
    shortenLimiter
} = require("../middleware/rateLimiter");
const authenticate = require("../middleware/authMiddleware");

const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
    "/shorten",
    authenticate,
    shortenLimiter,
    asyncHandler(shortenUrl)
);

router.get("/urls/:shortCode/stats",authenticate,asyncHandler(getUrlStats));

router.get("/urls",authenticate,asyncHandler(getMyUrls));

router.delete("/urls/:shortCode",authenticate,asyncHandler(deleteUrl));

module.exports = router;
