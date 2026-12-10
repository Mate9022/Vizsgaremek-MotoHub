const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/authRoutes")
const customerRoutes = require("./routes/customerRoutes")
const motorcycleRoutes = require("./routes/motorcycleRoutes")
const workOrderRoutes = require("./routes/workOrderRoutes")

const authMiddleware = require("./middleware/authMiddleware")
const errorMiddleware = require("./middleware/errorMiddleware")
const notFoundMiddleware = require("./middleware/notFoundMiddleware")

const app = express()

app.use(express.json())
app.use(cors({
    origin: "http://localhost:4200"
}))

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MotoHub API működik"
    })
})

app.use("/api/auth", authRoutes)

app.use("/api/customers", authMiddleware, customerRoutes)
app.use("/api/motorcycles", authMiddleware, motorcycleRoutes)
app.use("/api/work-orders", authMiddleware, workOrderRoutes)

app.use(notFoundMiddleware)
app.use(errorMiddleware)

module.exports = app