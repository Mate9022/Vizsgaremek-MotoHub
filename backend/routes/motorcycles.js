const express = require("express")
const db = require("../database/database")

const router = express.Router()

router.get("/", (req, res) => {
    const motorcycles = db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
        ORDER BY id DESC
    `).all()

    res.json({
        success: true,
        motorcycles
    })
})

module.exports = router