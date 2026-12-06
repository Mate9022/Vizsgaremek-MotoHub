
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

router.get("/:id", (req, res) => {
    const motorcycle = db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
        WHERE id = ?
    `).get(req.params.id)

    if (!motorcycle) {
        return res.status(404).json({
            success: false,
            message: "A motor nem található"
        })
    }

    res.json({
        success: true,
        motorcycle
    })
})


router.put("/:id", (req, res) => {
    const { customer_id, brand, model, year, license_plate, vin } = req.body

    if (!customer_id || !brand || !model) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a márka és a modell megadása kötelező"
        })
    }

    const motorcycle = db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ?
    `).get(req.params.id)

    if (!motorcycle) {
        return res.status(404).json({
            success: false,
            message: "A motor nem található"
        })
    }

    const customer = db.prepare(`
        SELECT id
        FROM customers
        WHERE id = ?
    `).get(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "A megadott ügyfél nem található"
        })
    }

    db.prepare(`
        UPDATE motorcycles
        SET customer_id = ?, brand = ?, model = ?, year = ?, license_plate = ?, vin = ?
        WHERE id = ?
    `).run(
        customer_id,
        brand,
        model,
        year || null,
        license_plate || null,
        vin || null,
        req.params.id
    )

    const updatedMotorcycle = db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
        WHERE id = ?
    `).get(req.params.id)

    res.json({
        success: true,
        message: "Motor sikeresen módosítva",
        motorcycle: updatedMotorcycle
    })
})


router.delete("/:id", (req, res) => {
    const motorcycle = db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ?
    `).get(req.params.id)

    if (!motorcycle) {
        return res.status(404).json({
            success: false,
            message: "A motor nem található"
        })
    }

    db.prepare(`
        DELETE FROM motorcycles
        WHERE id = ?
    `).run(req.params.id)

    res.json({
        success: true,
        message: "Motor sikeresen törölve"
    })
})


router.post("/", (req, res) => {
    const { customer_id, brand, model, year, license_plate, vin } = req.body

    if (!customer_id || !brand || !model) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a márka és a modell megadása kötelező"
        })
    }

    const customer = db.prepare(`
        SELECT id
        FROM customers
        WHERE id = ?
    `).get(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "A megadott ügyfél nem található"
        })
    }

    const result = db.prepare(`
        INSERT INTO motorcycles (customer_id, brand, model, year, license_plate, vin)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        customer_id,
        brand,
        model,
        year || null,
        license_plate || null,
        vin || null
    )

    const motorcycle = db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
        WHERE id = ?
    `).get(result.lastInsertRowid)

    res.status(201).json({
        success: true,
        message: "Motor sikeresen létrehozva",
        motorcycle
    })
})

module.exports = router
