import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
import cors from "cors"
import cookieParser from "cookie-parser"
import getCurrentuser from "./controllers/user.controller.js"
import protect from "./middleware/auth.middleware.js"

dotenv.config()

const port = process.env.PORT

const app = express()
app.use(cors({
    origin:process.env.FRONTEND_ORIGIN,
    credentials: true
}))

app.use(cookieParser())

app.use("/api/auth",proxy(process.env.AUTH_SERVICE))
app.use("/api/chat",proxy(process.env.CHAT_SERVICE))

app.get("/api/me",protect,getCurrentuser)

app.get('/',(req,res)=>{
    res.json({message:"Hello from gateway server"})
})

app.listen(port,()=>{
    console.log(`Gateway started at ${port}`)
})
