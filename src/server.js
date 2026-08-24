const express = require('express');
const generateCode = require('./utils/generateCode');
const app = express();

const PORT = 3000;

const urlDatabase = {};




app.use(express.json());



app.get("/",(req,res)=>{
    res.send("Welcome to LinkForge!");
});

app.post("/api/shorten",(req,res)=>{
    
    const { url } = req.body;

    const shortCode = generateCode();
    
    urlDatabase[shortCode] = url;


    res.json({
        originalUrl : url,
        shortCode: shortCode,
        shortUrl: `http://localhost:${PORT}/${shortCode}`
    });
});

app.get("/:shortCode",(req,res)=>{
    const {shortCode} = req.params;
    const originalUrl = urlDatabase[shortCode];

    if(!originalUrl){
        return res.status(404).send("Short URL not found");
    }

    res.redirect(originalUrl);
});






app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

