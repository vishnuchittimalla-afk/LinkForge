const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registerUser = async (req,res) =>{
    const { email , password } = req.body;

    const normalizedEmail = email?.trim().toLowerCase();

    if(!normalizedEmail || !password){
        return res.status(400).json({
            error:"Email and password are required"
        });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if(existingUser){
        return res.status(409).json({
            error : "User already exists"
        });
    }

    const passwordHash = await bcrypt.hash(password,12);

    const user = await User.create({
        email:normalizedEmail,
        passwordHash
    });

    return res.status(201).json({
        message:"User registered successfully",
        userId: user._id
    });
};

const loginUser = async (req,res) =>{
    const { email , password } = req.body;

    if(!email || !password){
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    const user = await User.findOne( { email });

    if(!user){
        return res.status(401).json({
            error : "Invalid email or password"
        });
    }

    const passwordMatch = await bcrypt.compare(password,
        user.passwordHash);

    if(!passwordMatch){
        return res.status(401).json({
            error:"Invalid email or password"
        });
    }

    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        {expiresIn : "1h"}
    );

    return res.status(200).json({
        message:"Login Successful",
        token
    });
}

module.exports = { 
    registerUser,
    loginUser
};

