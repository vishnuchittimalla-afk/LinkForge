const express = require('express');
const dotenv = require("dotenv");

const connectDB = require("./config/db");

const urlRoutes = require("./routes/urlRoutes");

const errorHandler = require("./middleware/errorMiddleware");

dotenv.config();

connectDB();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/",(req,res)=>{
    res.send("Welcome to LinkForge!");
});

app.use("/api",urlRoutes);

app.use(errorHandler);

app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

