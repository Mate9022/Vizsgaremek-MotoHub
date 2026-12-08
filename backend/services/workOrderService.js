const db = require("../database/database")

const getAll = ({ search, status, date_from, date_to, page, limit }) => {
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

    return {
        count: workOrders.length,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        workOrders
    }
}

const getStats = () => {
    return db.prepare(`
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
}

const getById = (id) => {
    return db.prepare(`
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
}

const getRawById = (id) => {
    return db.prepare(`
        SELECT *
        FROM work_orders
        WHERE id = ?
    `).get(id)
}

const customerExists = (customerId) => {
    return db.prepare(`
        SELECT id
        FROM customers
        WHERE id = ?
    `).get(customerId)
}

const motorcycleBelongsToCustomer = (customerId, motorcycleId) => {
    return db.prepare(`
        SELECT id
        FROM motorcycles
        WHERE id = ? AND customer_id = ?
    `).get(motorcycleId, customerId)
}

const create = ({
    customer_id,
    motorcycle_id,
    title,
    description,
    work_description,
    status,
    labor_cost,
    parts_cost
}) => {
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

    return getRawById(result.lastInsertRowid)
}

const update = (id, {
    customer_id,
    motorcycle_id,
    title,
    description,
    work_description,
    status,
    labor_cost,
    parts_cost
}) => {
    const existingWorkOrder = getRawById(id)

    if (!existingWorkOrder) {
        return null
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

    return getRawById(id)
}

const remove = (id) => {
    const workOrder = getRawById(id)

    if (!workOrder) {
        return false
    }

    db.prepare(`
        DELETE FROM work_orders
        WHERE id = ?
    `).run(id)

    return true
}

module.exports = {
    getAll,
    getStats,
    getById,
    getRawById,
    customerExists,
    motorcycleBelongsToCustomer,
    create,
    update,
    remove
}