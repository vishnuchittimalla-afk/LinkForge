
const csrfProtection = (req, res, next) => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");

    const allowedOrigin = new URL(
        process.env.BASE_URL
    ).origin;

    if (!origin || origin !== allowedOrigin) {
        return res.status(403).json({
            error: "Request origin is not allowed"
        });
    }

    next();
};

module.exports = csrfProtection;
