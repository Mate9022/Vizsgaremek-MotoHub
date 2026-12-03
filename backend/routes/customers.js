const express = require("express")
const db = require("../database/database")

const router = express.Router()

router.get("/", (req, res) => {
    const customers = db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        ORDER BY id DESC
    `).all()

    res.json({
        success: true,
        customers
    })
})

module.exports = router