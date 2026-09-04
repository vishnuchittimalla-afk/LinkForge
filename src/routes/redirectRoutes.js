const express = require("express");


const {redirectUrl} = require("../controllers/urlController");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/:shortCode",asyncHandler(redirectUrl));

module.exports = router;