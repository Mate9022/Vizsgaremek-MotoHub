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

router.post("/", (req, res) => {
    const { name, email, phone, address } = req.body

    if (!name) {
        return res.status(400).json({
            success: false,
            message: "A név megadása kötelező"
        })
    }

    const result = db.prepare(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `).run(name, email || null, phone || null, address || null)

    const customer = db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        WHERE id = ?
    `).get(result.lastInsertRowid)

    res.status(201).json({
        success: true,
        message: "Ügyfél sikeresen létrehozva",
        customer
    })
})

module.exports = router