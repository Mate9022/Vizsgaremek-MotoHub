
const express = require("express")
const db = require("../database/database")

const router = express.Router()

const allowedStatuses = [
    "pending",
    "in_progress",
    "completed",
    "cancelled"
]

const isValidDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false
    }

    const date = new Date(`${value}T00:00:00.000Z`)

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    )
}

const isValidId = (value) => {
    return Number.isInteger(Number(value)) && Number(value) > 0
}

const isValidCost = (value) => {
    return value !== null &&
        value !== undefined &&
        value !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
}

const getCustomerAndMotorcycle = (customerId, motorcycleId) => {
    return db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ? AND customer_id = ?
    `).get(motorcycleId, customerId)
}

router.get("/", (req, res) => {
    const { search, status, date_from, date_to } = req.query

    const page = Number(req.query.page || 1)
    const limit = Number(req.query.limit || 10)

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen lapozási paraméterek"
        })
    }

    if (search !== undefined && typeof search !== "string") {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen keresési paraméter"
        })
    }

    if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalap státusz"
        })
    }

    if (
        (date_from && !isValidDate(date_from)) ||
        (date_to && !isValidDate(date_to))
    ) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen dátumformátum. Használd az YYYY-MM-DD formátumot"
        })
    }

    if (date_from && date_to && date_from > date_to) {
        return res.status(400).json({
            success: false,
            message: "A kezdő dátum nem lehet későbbi a záró dátumnál"
        })
    }

    const conditions = []
    const params = []

    if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`

        conditions.push(`
            (
                CAST(work_orders.id AS TEXT) LIKE ?
                OR work_orders.title LIKE ?
                OR work_orders.description LIKE ?
                OR work_orders.work_description LIKE ?
                OR customers.name LIKE ?
                OR motorcycles.brand LIKE ?
                OR motorcycles.model LIKE ?
            )
        `)

        params.push(
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm
        )
    }

    if (status) {
        conditions.push("work_orders.status = ?")
        params.push(status)
    }

    if (date_from) {
        conditions.push("date(work_orders.created_at) >= date(?)")
        params.push(date_from)
    }

    if (date_to) {
        conditions.push("date(work_orders.created_at) <= date(?)")
        params.push(date_to)
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : ""

    const total = db.prepare(`
        SELECT COUNT(*) AS total
        FROM work_orders
        JOIN customers ON work_orders.customer_id = customers.id
        JOIN motorcycles ON work_orders.motorcycle_id = motorcycles.id
        ${whereClause}
    `).get(...params).total

    const offset = (page - 1) * limit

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
        ${whereClause}
        ORDER BY work_orders.id DESC
        LIMIT ? OFFSET ?
    `).all(...params, limit, offset)

    res.json({
        success: true,
        count: workOrders.length,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        workOrders
    })
})

router.get("/stats", (req, res) => {
    const stats = db.prepare(`
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,
            SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
            COALESCE(SUM(labor_cost), 0) AS total_labor_cost,
            COALESCE(SUM(parts_cost), 0) AS total_parts_cost
        FROM work_orders
    `).get()

    res.json({
        success: true,
        stats
    })
})

router.get("/:id", (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalapazonosító"
        })
    }

    const workOrder = db.prepare(`
        SELECT
            work_orders.*,
            customers.name AS customer_name,
            customers.email AS customer_email,
            customers.phone AS customer_phone,
            motorcycles.brand AS motorcycle_brand,
            motorcycles.model AS motorcycle_model,
            motorcycles.year AS motorcycle_year,
            motorcycles.license_plate AS motorcycle_license_plate,
            motorcycles.vin AS motorcycle_vin
        FROM work_orders
        JOIN customers ON work_orders.customer_id = customers.id
        JOIN motorcycles ON work_orders.motorcycle_id = motorcycles.id
        WHERE work_orders.id = ?
    `).get(id)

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
        status = "pending",
        labor_cost = 0,
        parts_cost = 0
    } = req.body

    if (!customer_id || !motorcycle_id || !title || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a motor és a munkalap címe kötelező"
        })
    }

    if (!isValidId(customer_id) || !isValidId(motorcycle_id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfél- vagy motorazonosító"
        })
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalap státusz"
        })
    }

    if (!isValidCost(labor_cost) || !isValidCost(parts_cost)) {
        return res.status(400).json({
            success: false,
            message: "A költségek csak nem negatív számok lehetnek"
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
            message: "Az ügyfél nem található"
        })
    }

    const motorcycle = getCustomerAndMotorcycle(
        customer_id,
        motorcycle_id
    )

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A kiválasztott motor nem tartozik az ügyfélhez"
        })
    }

    const result = db.prepare(`
        INSERT INTO work_orders (
            customer_id,
            motorcycle_id,
            title,
            description,
            work_description,
            status,
            labor_cost,
            parts_cost,
            completed_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        customer_id,
        motorcycle_id,
        title.trim(),
        description || null,
        work_description || null,
        status,
        Number(labor_cost),
        Number(parts_cost),
        status === "completed" ? new Date().toISOString() : null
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
    const { id } = req.params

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

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalapazonosító"
        })
    }

    const existingWorkOrder = db.prepare(`
        SELECT *
        FROM work_orders
        WHERE id = ?
    `).get(id)

    if (!existingWorkOrder) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    if (
        !customer_id ||
        !motorcycle_id ||
        !title ||
        typeof title !== "string" ||
        !title.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a motor és a munkalap címe kötelező"
        })
    }

    if (!isValidId(customer_id) || !isValidId(motorcycle_id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfél- vagy motorazonosító"
        })
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalap státusz"
        })
    }

    if (!isValidCost(labor_cost) || !isValidCost(parts_cost)) {
        return res.status(400).json({
            success: false,
            message: "A költségek csak nem negatív számok lehetnek"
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
            message: "Az ügyfél nem található"
        })
    }

    const motorcycle = getCustomerAndMotorcycle(
        customer_id,
        motorcycle_id
    )

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A kiválasztott motor nem tartozik az ügyfélhez"
        })
    }

    const completedAt = status === "completed"
        ? existingWorkOrder.completed_at || new Date().toISOString()
        : null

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
            completed_at = ?
        WHERE id = ?
    `).run(
        customer_id,
        motorcycle_id,
        title.trim(),
        description || null,
        work_description || null,
        status,
        Number(labor_cost),
        Number(parts_cost),
        completedAt,
        id
    )

    const workOrder = db.prepare(`
        SELECT *
        FROM work_orders
        WHERE id = ?
    `).get(id)

    res.json({
        success: true,
        message: "Munkalap sikeresen módosítva",
        workOrder
    })
})

router.delete("/:id", (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalapazonosító"
        })
    }

    const workOrder = db.prepare(`
        SELECT id
        FROM work_orders
        WHERE id = ?
    `).get(id)

    if (!workOrder) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    db.prepare(`
        DELETE FROM work_orders
        WHERE id = ?
    `).run(id)

    res.json({
        success: true,
        message: "Munkalap sikeresen törölve"
    })
})

module.exports = router
