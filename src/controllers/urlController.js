const Url = require("../models/Url");
const isValidUrl = require('../utils/validateUrl');
const generateCode = require('../utils/generateCode');

// const PORT = process.env.PORT ||3000;

const reservedCodes = [
    "api", "admin", "login", "signup", "about", "stats"
];




const shortenUrl = async (req, res) => {

    const { url, customCode, expiresAt } = req.body;

    if (
        typeof url !== "string" ||
        !url.trim() ||
        url.length > 4096
    ) {
        return res.status(400).json({
            error: "A valid URL of up to 4096 characters is required"
        });
    }

    if (
        customCode !== undefined &&
        (
            typeof customCode !== "string" ||
            customCode.length < 3 ||
            customCode.length > 50
        )
    ) {
        return res.status(400).json({
            error: "Custom alias must contain 3 to 50 characters"
        });
    }

    if (
        expiresAt !== undefined &&
        typeof expiresAt !== "string"
    ) {
        return res.status(400).json({
            error: "Invalid expiration date"
        });
    }


    if (
        customCode &&
        reservedCodes.includes(customCode.toLowerCase())
    ) {
        return res.status(400).json({
            error: "That custom alias is reserved"
        });
    }



    if (customCode) {
        const isValidCustomCode = /^[a-zA-Z0-9_-]+$/.test(customCode);
        if (!isValidCustomCode) {
            return res.status(400).json({
                error: "Custom alias can only contain letters, numbers, hyphens, and underscores"
            });
        }
    }

    let expirationDate = null;

    if (expiresAt) {
        expirationDate = new Date(expiresAt);
        if (Number.isNaN(expirationDate.getTime())) {
            return res.status(400).json({
                error: "Invalid expiration date"
            });
        }
        if (expirationDate <= new Date()) {
            return res.status(400).json({
                error: "Expiration date must be in the future"
            });
        }
    }

    if (!url) {
        return res.status(400).json({
            error: "URL is required"
        });
    }

    if (!isValidUrl(url)) {
        return res.status(400).json({
            error: "Please provide a valid HTTP or HTTPS URL"
        });
    }

    let newUrl;

    if (customCode) {
        try {
            newUrl = await Url.create({
                originalUrl: url,
                shortCode: customCode,
                expiresAt: expirationDate,
                user: req.user.userId
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    error: "That custom alias is already in use"
                });
            }
            throw error;
        }
    }
else {
    for (let attempt = 0; attempt < 5; attempt++) {

        const shortCode = generateCode();

        if (reservedCodes.includes(shortCode.toLowerCase())) {
            continue;
        }

        try {
            newUrl = await Url.create({
                originalUrl: url,
                shortCode: shortCode,
                expiresAt: expirationDate,
                user: req.user.userId
            });

            break;

        } catch (error) {
            if (error.code !== 11000) {
                throw error;
            }
        }
    }

    if (!newUrl) {
        return res.status(500).json({
            error: "Could not generate a unique short URL"
        });
    }
}

    return res.status(201).json({
        shortUrl: `${process.env.BASE_URL}/${newUrl.shortCode}`,
        shortCode: newUrl.shortCode
    });
}


const redirectUrl = async (req, res) => {
    const { shortCode } = req.params;
    const now = new Date();

    const url = await Url.findOneAndUpdate(
        {
            shortCode,
            $or: [
                { expiresAt: null },
                { expiresAt: { $gt: now } }
            ]
        },
        {
            $inc: { clicks: 1 },
            $max: { lastClickedAt: now }
        },
        {
            returnDocument: "after"
        }
    );

    if (!url) {
        const existingUrl = await Url.findOne({
            shortCode
        });

        if (!existingUrl) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        return res.status(410).json({
            error: "This short URL has expired"
        });
    }

    return res.redirect(url.originalUrl);
};


const getUrlStats = async (req, res) => {
    const { shortCode } = req.params;
    const url = await Url.findOne({
        shortCode,
        user: req.user.userId
    });
    if (!url) {
        return res.status(404).json({
            error: "Short URL not found"
        });
    }

    res.json({
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        clicks: url.clicks,
        createdAt: url.createdAt,
        lastClickedAt: url.lastClickedAt,
        expiresAt: url.expiresAt
    });
};

const getMyUrls = async (req, res) => {
    const urls = await Url.find({
        user: req.user.userId
    }).sort({
        createdAt: -1
    });
    res.json({
        urls
    });
};

const deleteUrl = async (req, res) => {
    const { shortCode } = req.params;
    const deletedUrl = await Url.findOneAndDelete({
        shortCode,
        user: req.user.userId
    });
    if (!deletedUrl) {
        return res.status(404).json({
            error: "Short URL not found"
        });
    }
    res.json({
        message: "Short URL deleted successfully"
    });
};



module.exports = {
    shortenUrl,
    redirectUrl,
    getUrlStats,
    getMyUrls,
    deleteUrl
};
