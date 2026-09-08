const express = require('express');
const dotenv = require("dotenv");

const connectDB = require("./config/db");

const errorHandler = require("./middleware/errorMiddleware");

const urlRoutes = require("./routes/urlRoutes");
const redirectRoutes = require("./routes/redirectRoutes");
const authRoutes = require("./routes/authRoutes");


dotenv.config();

connectDB();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static("public"));

app.use("/api",urlRoutes);
app.use("/api/auth",authRoutes);
app.use("/",redirectRoutes);

app.use(errorHandler);

app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

