const express = require("express");

const { shortenUrl,redirectUrl} = require("../controllers/urlController");

const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/shorten",asyncHandler(shortenUrl));

router.get("/:shortCode",asyncHandler(redirectUrl));

module.exports = router;
