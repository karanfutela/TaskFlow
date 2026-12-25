require("dotenv").config();
const mongoose = require("mongoose");

async function connectDB(){
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Databse connected successfully!");
}

module.exports = connectDB;