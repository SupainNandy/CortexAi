import express from "express"
import dotenv from "dotenv"
import connectDB from "./config/db.js"
import router from "./routes/auth.route.js"

dotenv.config()

const port = process.env.PORT

const app = express()
app.use(express.json())

//Health
app.get('/',(req,res)=>{
    res.json({message:"Hello from auth server"})
})


//Auth
app.use("/",router)

app.listen(port,()=>{
    console.log(`Auth started at ${port}`)
    connectDB()
})
