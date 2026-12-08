
const express = require("express")
const db = require("../database/database")

const router = express.Router()

router.get("/", (req, res) => {
    const workOrders = db.prepare(`
        SELECT
            work_orders.id,
            work_orders.customer_id,
            work_orders.motorcycle_id,
            work_orders.title,
            work_orders.description,
            work_orders.work_description,
            work_orders.status,
            work_orders.labor_cost,
            work_orders.parts_cost,
            work_orders.created_at,
            work_orders.updated_at,
            work_orders.completed_at,
            customers.name AS customer_name,
            motorcycles.brand AS motorcycle_brand,
            motorcycles.model AS motorcycle_model
        FROM work_orders
        JOIN customers ON work_orders.customer_id = customers.id
        JOIN motorcycles ON work_orders.motorcycle_id = motorcycles.id
        ORDER BY work_orders.id DESC
    `).all()

    res.json({
        success: true,
        workOrders
    })
})

router.get("/:id", (req, res) => {
    const workOrder = db.prepare(`
        SELECT
            work_orders.*,
            customers.name AS customer_name,
            motorcycles.brand AS motorcycle_brand,
            motorcycles.model AS motorcycle_model
        FROM work_orders
        JOIN customers ON work_orders.customer_id = customers.id
        JOIN motorcycles ON work_orders.motorcycle_id = motorcycles.id
        WHERE work_orders.id = ?
    `).get(req.params.id)

    if (!workOrder) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    res.json({
        success: true,
        workOrder
    })
})

router.post("/", (req, res) => {
    const {
        customer_id,
        motorcycle_id,
        title,
        description,
        work_description,
        labor_cost,
        parts_cost
    } = req.body

    if (!customer_id || !motorcycle_id || !title) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a motor és a munkalap címe kötelező"
        })
    }

    if (
        (labor_cost !== undefined && (!Number.isFinite(labor_cost) || labor_cost < 0)) ||
        (parts_cost !== undefined && (!Number.isFinite(parts_cost) || parts_cost < 0))
    ) {
        return res.status(400).json({
            success: false,
            message: "A költségeknek nem negatív számoknak kell lenniük"
        })
    }

    const motorcycle = db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ? AND customer_id = ?
    `).get(motorcycle_id, customer_id)

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A motor nem található, vagy nem ehhez az ügyfélhez tartozik"
        })
    }

    const result = db.prepare(`
        INSERT INTO work_orders (
            customer_id,
            motorcycle_id,
            title,
            description,
            work_description,
            labor_cost,
            parts_cost
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        customer_id,
        motorcycle_id,
        title,
        description || null,
        work_description || null,
        labor_cost ?? 0,
        parts_cost ?? 0
    )

    const workOrder = db.prepare(`
        SELECT *
        FROM work_orders
        WHERE id = ?
    `).get(result.lastInsertRowid)

    res.status(201).json({
        success: true,
        message: "Munkalap sikeresen létrehozva",
        workOrder
    })
})

router.put("/:id", (req, res) => {
    const {
        customer_id,
        motorcycle_id,
        title,
        description,
        work_description,
        status,
        labor_cost,
        parts_cost
    } = req.body

    const allowedStatuses = [
        "pending",
        "in_progress",
        "completed",
        "cancelled"
    ]

    if (!customer_id || !motorcycle_id || !title) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a motor és a munkalap címe kötelező"
        })
    }

    if (
        (labor_cost !== undefined && (!Number.isFinite(labor_cost) || labor_cost < 0)) ||
        (parts_cost !== undefined && (!Number.isFinite(parts_cost) || parts_cost < 0))
    ) {
        return res.status(400).json({
            success: false,
            message: "A költségeknek nem negatív számoknak kell lenniük"
        })
    }

    if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalap státusz"
        })
    }

    const existingWorkOrder = db.prepare(`
        SELECT id
        FROM work_orders
        WHERE id = ?
    `).get(req.params.id)

    if (!existingWorkOrder) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    const motorcycle = db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ? AND customer_id = ?
    `).get(motorcycle_id, customer_id)

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A motor nem található, vagy nem ehhez az ügyfélhez tartozik"
        })
    }

    const selectedStatus = status || "pending"

    db.prepare(`
        UPDATE work_orders
        SET
            customer_id = ?,
            motorcycle_id = ?,
            title = ?,
            description = ?,
            work_description = ?,
            status = ?,
            labor_cost = ?,
            parts_cost = ?,
            updated_at = CURRENT_TIMESTAMP,
            completed_at = CASE
                WHEN ? = 'completed' THEN COALESCE(completed_at, CURRENT_TIMESTAMP)
                ELSE NULL
            END
        WHERE id = ?
    `).run(
        customer_id,
        motorcycle_id,
        title,
        description || null,
        work_description || null,
        selectedStatus,
        labor_cost ?? 0,
        parts_cost ?? 0,
        selectedStatus,
        req.params.id
    )

    const updatedWorkOrder = db.prepare(`
        SELECT *
        FROM work_orders
        WHERE id = ?
    `).get(req.params.id)

    res.json({
        success: true,
        message: "Munkalap sikeresen módosítva",
        workOrder: updatedWorkOrder
    })
})

router.delete("/:id", (req, res) => {
    const workOrder = db.prepare(`
        SELECT id
        FROM work_orders
        WHERE id = ?
    `).get(req.params.id)

    if (!workOrder) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    db.prepare(`
        DELETE FROM work_orders
        WHERE id = ?
    `).run(req.params.id)

    res.json({
        success: true,
        message: "Munkalap sikeresen törölve"
    })
})

module.exports = router
