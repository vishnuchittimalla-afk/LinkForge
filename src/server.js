require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");
const csrfProtection = require("./middleware/csrfProtection");
const urlRoutes = require("./routes/urlRoutes");
const redirectRoutes = require("./routes/redirectRoutes");
const authRoutes = require("./routes/authRoutes");

const cookieParser = require("cookie-parser");


connectDB();

const app = express();
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(cookieParser());
app.use("/api", csrfProtection);
app.use(express.static("public"));

app.use("/api",urlRoutes);
app.use("/api/auth",authRoutes);
app.use("/",redirectRoutes);

app.use(errorHandler);

app.listen(PORT,()=>{
    console.log(`LinkForge server running on http://localhost:${PORT}`);
});

