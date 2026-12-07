import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'
import UserModel from '../models/User.model.js';
import Mailer from '../utils/Mailer.js'

export const register = async (req, res) => {

   try {
      // logic

      // read all the field from client/ form
      // add validation 
      // hash password
      // insert data in the collection
      // response

      const { name, email, password, dob, phone,
         address, bio, hobbies, favoritePlaces
      } = req.body;

      // mandetory fields validation
      if (!name || !email || !password || !dob || !phone) {
         return res.status(400).json({
            success: false,
            message: "All fields are required!"
         })
      }

      // password validation
      if (password.length < 8) {
         return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters!"
         })
      }

      // check user exist or not
      const existingUser = await UserModel.findOne({ email });

      if (existingUser) {
         return res.status(400).json({
            success: false,
            message: "User already exist!"
         })
      }


      //hash password
      const hashPassword = await bcrypt.hash(password, 10);


      // profilePic 
      let profilePicture = null;

      if (req.file) {
         profilePicture = req.file.path;
      }

      let parsedAddress = null;
      if (address) {
         parsedAddress = JSON.parse(address)
      }

      let parsedHobbies = null;
      if (hobbies) {
         parsedHobbies = JSON.parse(hobbies)
      }

      let parsedFavoritePlaces = null;
      if (favoritePlaces) {
         parsedFavoritePlaces = JSON.parse(favoritePlaces)
      }


      // insert data in the collection

      const user = await UserModel.create({
         name,
         email,
         password: hashPassword,
         profilePicture,
         dob,
         phone,
         address: parsedAddress,
         bio,
         hobbies: parsedHobbies,
         favoritePlaces: parsedFavoritePlaces
      })

      // email send
      // await Mailer(
      //    email,
      //    "Registration Successfull",
      //    '',
      //    name
      // )

      const userData = await UserModel.findOne({ _id: user._id }).select('-password')


      return res.status(201).json({
         success: true,
         message: "Registraiton successfull!",
         data: userData
      })
   } catch (error) {
      console.log(error)
      return res.status(500).json({
         success: false,
         message: "Server Error!"
      })
   }

}

export const login = async (req, res) => {
   try {
      // read data (email, password) 
      // mandetory validation
      // user exist or not
      // password validation (bcrypt)
      // token genration (jsonwebtoken)
      // response

      const { email, password } = req.body;

      if (!email || !password) {
         return res.status(400).json({
            success: false,
            message: "Email and password are mandetory"
         })
      }

      const existUser = await UserModel.findOne({ email });
      console.log(existUser)

      if (!existUser) {
         return res.status(404).json({
            success: false,
            message: "Invalid email id"
         })
      }

      const isPasswordMatch = await bcrypt.compare(password, existUser.password)// return boolean

      if (!isPasswordMatch) {
         return res.status(404).json({
            success: false,
            message: "Invalid password!"
         })
      }

      const token = jwt.sign(
         { _id: existUser._id },
         process.env.SECRET_KEY,
         { expiresIn: process.env.EXPIRES_IN }
      )

      const refreshToken = jwt.sign(
         { _id: existUser._id },
         process.env.SECRET_KEY,
         { expiresIn: process.env.EXPIRES_IN_REFRESH }
      )

      return res.status(200).json({
         success: true,
         message: "Login Successfull!",
         data: {
            token,
            refreshToken,
            user: {
               _id: existUser._id,
               name: existUser.name,
               email: existUser.email,
               profilePicture: existUser.profilePicture,
               dob: existUser.dob,
               phone: existUser.phone,
               address: existUser.address,
               bio: existUser.bio,
               hobbies: existUser.hobbies,
               favoritePlaces: existUser.favoritePlaces,
            }
         }
      })
   } catch (error) {
      console.log(error)
      return res.status(500).json({
         success: false,
         message: "Server Error!"
      })
   }
}

export const MyProfile = async (req, res) => {
   try {

      const userID = req.user.id;

      const existUser = await UserModel.findById(userID)

      return res.status(200).json({
         success: true,
         message: "Profile fetched!",
         data: {
            user: {
               _id: existUser._id,
               name: existUser.name,
               email: existUser.email,
               profilePicture: existUser.profilePicture,
               dob: existUser.dob,
               phone: existUser.phone,
               address: existUser.address,
               bio: existUser.bio,
               hobbies: existUser.hobbies,
               favoritePlaces: existUser.favoritePlaces,
            }
         }
      })
   } catch (error) {
      console.log(error)
      return res.status(500).json({
         success: false,
         message: "Server Error!"
      })
   }
}

export const generateNewTokens = async (req, res) => {

   try {
      const userID = req.user.id;

      const existUser = await UserModel.findById(userID)

      const token = jwt.sign(
         { _id: existUser._id },
         process.env.SECRET_KEY,
         { expiresIn: process.env.EXPIRES_IN }
      )

      const refreshToken = jwt.sign(
         { _id: existUser._id },
         process.env.SECRET_KEY,
         { expiresIn: process.env.EXPIRES_IN_REFRESH }
      )

      return res.status(200).json({
         success: true,
         message: "Profile fetched!",
         data: {
            token,
            refreshToken,
            user: {
               _id: existUser._id,
               name: existUser.name,
               email: existUser.email,
               profilePicture: existUser.profilePicture,
               dob: existUser.dob,
               phone: existUser.phone,
               address: existUser.address,
               bio: existUser.bio,
               hobbies: existUser.hobbies,
               favoritePlaces: existUser.favoritePlaces,
            }
         }
      })

   } catch (error) {
      console.log(error)
      return res.status(500).json({
         success: false,
         message: "Server Error!"
      })
   }

}