import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import connectDB from './config/db.js'

import http from 'http';
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import UserModel from '../models/User.model.js'
import TripModel from '../models/Trip.model.js';
import TripRequestModel from '../models/TripRequest.model.js';
import MessageModel from '../models/Message.model.js';


const PORT = process.env.PORT || 500;


const httpServer = http.createServer(app)



const io = new Server(httpServer, {
    cors: {
        origin: [
            'http://localhost:5173',
            'http://127.0.0.1:5173'
        ],
        methods: ["GET", "POST"],
        credentials: true
    }
})

// socket token verify
io.use(async (socket, next)=>{

    try {
        
        const token = socket.handshake.auth?.token;

        if(!token){
            return next(new Error("Authorization token is requried!"))
        }

        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const existUser = await UserModel.findById(decode._id);

        if(!existUser){
            return next(new Error("Unauthorized User!"))
        }

        socket.userId = existUser._id.toString();

        next()


    } catch (error) {
        console.log("Socket authentication Error!", error)

        next(new Error("Server Error!"))
    }

})


io.on("connection", (socket)=>{

    const userId = socket.userId;

    socket.join(`user:${userId}`)

    console.log(`User Connected: ${userId}`)

    socket.on("chat:send", async(payload, acknowledge)=>{

        console.log(payload)

        const reply = (result)=>{
            if(typeof acknowledge === "function"){
                acknowledge(result)
            }
        }

        try {
            
            const { tripId, receiverId, message } = payload;

            const text = typeof message ==="string" ? message.trim() : ""

            console.log("text")

            if(!tripId || !receiverId || !text){
                return reply({
                    success: false,
                    message: "Trip, receiver and message are required!"
                })
            }

            if(text.length > 5000){
                return reply({
                    success: false,
                    message: "Message cannot exceed 5000 characters."
                })
            }

            if(receiverId === userId){
                return reply({
                    success: false,
                    message: "You cannot message yourself."
                })
            }

            console.log("ABC")

            const trip = await TripModel.findById(tripId).select("_id creator destination").lean()
            if(!trip){
                return reply({
                    success: false,
                    message: "Trip not found."
                })
            }
            
            console.log(trip)
            const acceptedRequest = await TripRequestModel.findOne({
                trip: tripId,
                status: "ACCEPTED",
                $or: [
                    {
                        requestor: userId, receiver: receiverId
                    },
                    {
                        requestor: receiverId, receiver: userId 
                    }
                ]
            }).lean()

            if(!acceptedRequest){
                return reply({
                    success: false,
                    message: "Chat is available only to accepted trip participants."
                })
            }

            console.log("acceptedRequest", acceptedRequest)

            const participants= [
                trip.creator.toString(),
                acceptedRequest.requestor.toString(),
                acceptedRequest.receiver.toString()
            ]

            if(!participants.includes(userId) ||
            !participants.includes(receiverId) ||
            trip.creator.toString() === userId && 
            trip.creator.toString() === receiverId){
                return reply({
                    success: false,
                    message: "You are not authorized to message this traveler."
                })
            }

            console.log("participants", participants)


            const sendMessage = await MessageModel.create({
                trip: tripId,
                sender: userId,
                receiver: receiverId,
                message: text
            })

            console.log("sendMessage", sendMessage)

            const populateMessage = await MessageModel.findById(sendMessage._id)
            .populate("sender", "name profilePicture")
            .populate("receiver", "name profilePicture")

            const event = {
                success: true,
                data: populateMessage
            }

            console.log("event", event)

            io.to(`user:${userId}`)
              .to(`user:${receiverId}`)
              .emit("chat:new-message", event.data)

            reply(event)  
        } catch (error) {
            console.error("Socket chat error!")
            reply({
                success: false,
                message: "Unable to send message"
            })
        }

    })


})




const startServer = async () => {

    try {
        await connectDB();

        httpServer.listen(PORT, () => {
            console.log("SERVER IS UP & RUNNING...")
        })
    } catch (error) {
        console.log("ERROR", error)
    }

}

startServer()