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


router.get("/:id", (req, res) => {
    const customer = db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        WHERE id = ?
    `).get(req.params.id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    res.json({
        success: true,
        customer
    })
})

router.put("/:id", (req, res) => {
    const { name, email, phone, address } = req.body

    if (!name) {
        return res.status(400).json({
            success: false,
            message: "A név megadása kötelező"
        })
    }

    const customer = db.prepare(`
        SELECT id
        FROM customers
        WHERE id = ?
    `).get(req.params.id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    db.prepare(`
        UPDATE customers
        SET name = ?, email = ?, phone = ?, address = ?
        WHERE id = ?
    `).run(
        name,
        email || null,
        phone || null,
        address || null,
        req.params.id
    )

    const updatedCustomer = db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        WHERE id = ?
    `).get(req.params.id)

    res.json({
        success: true,
        message: "Ügyfél sikeresen módosítva",
        customer: updatedCustomer
    })
})

router.delete("/:id", (req, res) => {
    const customer = db.prepare(`
        SELECT id
        FROM customers
        WHERE id = ?
    `).get(req.params.id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    db.prepare(`
        DELETE FROM customers
        WHERE id = ?
    `).run(req.params.id)

    res.json({
        success: true,
        message: "Ügyfél sikeresen törölve"
    })
})

module.exports = router