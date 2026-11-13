const express = require("express")
const db = require("./database/database")

require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "MotoHub API működik"
    })
})

app.listen(PORT, () => {
    console.log(`MotoHub API elindult a ${PORT}-es porton.`)
})