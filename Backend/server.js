import express from "express"
import cors from 'cors'
import 'dotenv/config'
import { AppDataSource } from "./config/database.js"
import connectCloudinary from "./config/cloudinary.js"
import userRouter from "./routes/userRoute.js"
import doctorRouter from "./routes/doctorRoute.js"
import adminRouter from "./routes/adminRoute.js"
import receptionistRouter from "./routes/receptionistRoute.js"

// app config
const app = express()
const port = 4000  // Make sure this is using PORT, not DB_PORT

// Initialize database and cloudinary
const initializeApp = async () => {
  try {
    // Connect to MySQL database via TypeORM
    await AppDataSource.initialize()
    console.log('✅ MySQL Database connected successfully')
    
    // Connect to Cloudinary
    connectCloudinary()
    console.log('✅ Cloudinary connected successfully')
    
  } catch (error) {
    console.error('❌ Error initializing app:', error)
    process.exit(1)
  }
}

// Initialize the app
initializeApp()

// middlewares
app.use(express.json())
app.use(cors())

// api endpoints
app.use("/api/user", userRouter)
app.use("/api/admin", adminRouter)
app.use("/api/doctor", doctorRouter)
app.use("/api/receptionist", receptionistRouter)

app.get("/", (req, res) => {
  res.send("API Working with MySQL Database")
});

// Make sure you're using the correct port variable
app.listen(port, () => console.log(`🚀 Server started on PORT:${port}`))
