const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/authRoutes")
const customerRoutes = require("./routes/customerRoutes")
const motorcycleRoutes = require("./routes/motorcycleRoutes")
const workOrderRoutes = require("./routes/workOrderRoutes")

const app = express()

app.use(express.json())
app.use(cors({
    origin: "http://localhost:4200"
}))

app.use("/api/auth", authRoutes)
app.use("/api/customers", customerRoutes)
app.use("/api/motorcycles", motorcycleRoutes)
app.use("/api/work-orders", workOrderRoutes)

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MotoHub API működik"
    })
})

module.exports = app
