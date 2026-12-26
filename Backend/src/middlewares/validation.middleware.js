const {body, validationResult} = require("express-validator");

async function validateResult(req, res, next){
    const errors = validationResult(req);

    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    next();
}

//validation rules for user registration
const registerUserValidationRules = [
    body("username").isString().withMessage("Username must be a string"),
    body("password").isString().withMessage("password must be a string")
    .isLength({min : 8})
    .withMessage("Password must be at least 8 characters long!"),
    body("email").isString().withMessage("Email must be a string"),validateResult
]

//validation rules for user login


module.exports = {registerUserValidationRules};

