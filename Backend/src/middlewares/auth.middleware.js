const jwt = require("jsonwebtoken");

async function authenticateUser(req, res, next){
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({message: "Unauthorized attempt, Login first!"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
    }catch(err){
        console.error("Failed to validate token: ", err);
        res.status(401).json({message: "Unauthorized!"});
    }
}

module.exports = {authenticateUser};