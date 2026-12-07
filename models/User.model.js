import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 60
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    profilePicture: {
        type: String,
        default: null
    },
    // personal information
    dob: {
        type: Date,
        required: true
    },
    phone: {
        type: String,
        trim: true,
        minlength: 10,
        maxlength: 10
    },
    //address
    address: {
       city: String,
       state: String,
       country: String
    },
    //profile
    bio: {
        type: String
    },
    hobbies: [{type: String}],
    favoritePlaces:[{type: String}],
    isVerified: {
        type: Boolean,
        required: true,
        default: false
    },
    rating: {
        average: Number,
        count: Number
    }
},
{ timestamps: true })


export default mongoose.model("User", userSchema)