import cors from 'cors';
import express from 'express';
const app = express();
import authRouter from '../router/auth.router.js';
import tripRouter from '../router/trip.router.js';
import userRouter from '../router/user.router.js';
import messageRouter from '../router/message.router.js';


// middlewares
app.use(cors()) // middleware
app.use(express.json()) // middleware
app.use("/uploads", express.static("uploads"))


// routers
app.use("/auth", authRouter)
app.use("/trip", tripRouter)
app.use("/user", userRouter)
app.use("/message", messageRouter)


// http://localhost:500/trip/create
// POST
// Content-Type: "application/json"
// Authorization: "Bearer token"

export default app;