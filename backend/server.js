const express = require("express")
const db = require("./database/database")
const authRoutes = require("./routes/auth")
const cors = require("cors")
const customerRoutes = require("./routes/customers")

require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(cors({
    origin: "http://localhost:4200"
}))
app.use("/api/auth", authRoutes)
app.use("/api/customers", customerRoutes)


app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MotoHub API működik"
    })
})

app.listen(PORT, () => {
    console.log(`MotoHub API elindult a ${PORT}-es porton.`)
})