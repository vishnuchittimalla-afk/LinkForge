const express = require("express");

const { shortenUrl,getUrlStats} = require("../controllers/urlController");

const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/shorten",asyncHandler(shortenUrl));

router.get("/urls/:shortCode/stats",asyncHandler(getUrlStats));

module.exports = router;
