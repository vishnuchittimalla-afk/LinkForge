const express = require('express');
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const Url = require('./models/Url');

dotenv.config();

connectDB();
const generateCode = require('./utils/generateCode');
const app = express();

const PORT = process.env.PORT || 3000;

// const urlDatabase = {};




app.use(express.json());



app.get("/",(req,res)=>{
    res.send("Welcome to LinkForge!");
});

app.post("/api/shorten",async (req,res)=>{
    
    const { url } = req.body;

    const shortCode = generateCode();
    
    const newUrl = await Url.create({
        originalUrl:url,
        shortCode:shortCode
    });


    res.json({
        originalUrl : newUrl.originalUrl,
        shortCode: newUrl.shortCode,
        shortUrl: `http://localhost:${PORT}/${newUrl.shortCode}`
    });
});

app.get("/:shortCode",async (req,res)=>{
    const {shortCode} = req.params;
    const url = await Url.findOne({ shortCode });


    if(!url){
        return res.status(404).send("Short URL not found");
    }

    url.clicks +=1;

    await url.save();

    res.redirect(url.originalUrl);
});





app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

