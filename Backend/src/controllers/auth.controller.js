const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const userModel = require("../models/user.model");

//api for user registration.
async function registerUser(req, res){
    const {username, email, password} = req.body;

    const isUserAlreadyExists = await userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    });

    //if a user with same username or email already exists
    if(isUserAlreadyExists){
        return res.status(409).json({message: "User already exists!"});
    }

    try{
        //hashing password
        const hash = await bcrypt.hash(password, 10);
        const user = await userModel.create({
            username, email, password:hash 
        })

        const token = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET);

        res.cookie("token", token, {
            httpOnly : true,
            secure: process.env.NODE_ENV==="production",
            sameSite : "lax"
        });

        res.status(201).json({
            message: "User registered successfully!",
            user :{
                id: user._id,
                username: user.username
            }
        })
    }catch(err) {

        if(err.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists!"
            });
        }

        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function loginUser(req, res){

}

async function logoutUser(req, res){

}

module.exports = {registerUser, loginUser, logoutUser};