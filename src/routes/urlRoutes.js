const express = require("express");

const { shortenUrl,getUrlStats} = require("../controllers/urlController");

const authenticate = require("../middleware/authMiddleware");

const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/shorten",authenticate,asyncHandler(shortenUrl));

router.get("/urls/:shortCode/stats",authenticate,asyncHandler(getUrlStats));

module.exports = router;
