const express = require('express');

const app = express();

const PORT = 3000;

app.get("/",(req,res)=>{
    res.send("Welcome to LinkForge!");
});

app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

