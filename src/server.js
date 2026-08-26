const express = require('express');
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const Url = require('./models/Url');

dotenv.config();

const isValidUrl = require("./utils/validateUrl");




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
    
    if(!url){
        return res.status(400).json({
            error: "URL is required"
        });
    }

    if(!isValidUrl(url)){
        return res.status(400).json({
            error: "Please provide a valid HTTP or HTTPS URL"
        });
    }

    const shortCode = generateCode();
    
    const newUrl = await Url.create({
        originalUrl:url,
        shortCode:shortCode
    });


    res.status(201).json({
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

