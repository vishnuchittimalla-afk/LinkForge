
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

// Register user
const registerUser = async (req, res) => {
    const { email, password } = req.body;



    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            error: "Valid email and password are required"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    const existingUser = await User.findOne({
        email: normalizedEmail
    });



    if (existingUser) {
        return res.status(409).json({
            error: "User already exists"
        });
    }


const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (
    normalizedEmail.length > 254 ||
    !emailPattern.test(normalizedEmail)
) {
    return res.status(400).json({
        error: "Please provide a valid email address"
    });
}

if (password.length < 8) {
    return res.status(400).json({
        error: "Password must contain at least 8 characters"
    });
}

if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
        error: "Password must not exceed 72 bytes"
    });
}


    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
        email: normalizedEmail,
        passwordHash
    });

    return res.status(201).json({
        message: "User registered successfully",
        userId: user._id
    });
};

// Login user
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            error: "Valid email and password are required"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    const user = await User.findOne({
        email: normalizedEmail
    });

    if (!user) {
        return res.status(401).json({
            error: "Invalid email or password"
        });
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!passwordMatch) {
        return res.status(401).json({
            error: "Invalid email or password"
        });
    }

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.cookie("token", token, {
        ...cookieOptions,
        maxAge: 60 * 60 * 1000
    });

    return res.status(200).json({
        message: "Login successful"
    });
};

// Logout user
const logoutUser = (req, res) => {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
        message: "Logout successful"
    });
};

// Verify current session
const getCurrentUser = async (req, res) => {
    const user = await User.findById(
        req.user.userId
    ).select("_id email");

    if (!user) {
        res.clearCookie("token", cookieOptions);

        return res.status(401).json({
            error: "User no longer exists"
        });
    }

    return res.status(200).json({
        user: {
            id: user._id,
            email: user.email
        }
    });
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
};
