const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    description : {
        type : String,
        maxlength : 60,
        trim : true
    },
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        required : true,
        ref : "user"
    },
    members: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user",
                required: true
            },
            role: {
                type: String,
                enum: ["leader", "member"],
                default: "member"
            }
        }
    ]
}, { timestamps: true });

const projectModel = mongoose.model("project", projectSchema);

module.exports = projectModel;