import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
import cors from "cors"
import cookieParser from "cookie-parser"
import getCurrentuser from "./controllers/user.controller.js"
import protect from "./middleware/auth.middleware.js"
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js"

dotenv.config()

const port = process.env.PORT

const app = express()
app.use(cors({
    origin:process.env.FRONTEND_ORIGIN,
    credentials: true
}))

app.use(cookieParser())

// #auth services
app.use("/api/auth",proxy(process.env.AUTH_SERVICE))

// #chat services
app.use("/api/chat",protect,proxyWithHeaders(process.env.CHAT_SERVICE))

app.get("/api/me",protect,getCurrentuser)


//Agent
app.get("/api/agent",protect,proxy(process.env.AGENT_SERVICE))

app.get('/',(req,res)=>{
    res.json({message:"Hello from gateway server"})
})

app.listen(port,()=>{
    console.log(`Gateway started at ${port}`)
})
