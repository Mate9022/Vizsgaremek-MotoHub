const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const { rateLimit } = require("express-rate-limit")

const authRoutes = require("./routes/authRoutes")
const customerRoutes = require("./routes/customerRoutes")
const motorcycleRoutes = require("./routes/motorcycleRoutes")
const workOrderRoutes = require("./routes/workOrderRoutes")

const authMiddleware = require("./middleware/authMiddleware")
const errorMiddleware = require("./middleware/errorMiddleware")
const notFoundMiddleware = require("./middleware/notFoundMiddleware")

const app = express()

const apiLimiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    limit: Number(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Túl sok kérés érkezett. Próbáld újra később."
    }
})

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Túl sok hitelesítési kísérlet. Próbáld újra 15 perc múlva."
    }
})

app.use(helmet())
app.use(express.json())
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:4200"
}))

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MotoHub API működik"
    })
})

app.use("/api/auth/register", authLimiter)
app.use("/api/auth/login", authLimiter)
app.use("/api/auth", authRoutes)

app.use("/api/customers", apiLimiter, authMiddleware, customerRoutes)
app.use("/api/motorcycles", apiLimiter, authMiddleware, motorcycleRoutes)
app.use("/api/work-orders", apiLimiter, authMiddleware, workOrderRoutes)

app.use(notFoundMiddleware)
app.use(errorMiddleware)

module.exports = app