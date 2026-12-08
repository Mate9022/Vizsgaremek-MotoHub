const db = require("../database/database")

const getAll = () => {
    return db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
        ORDER BY id DESC
    `).all()
}

const getById = (id) => {
    return db.prepare(`
        SELECT id, customer_id, brand, model, year, license_plate, vin, created_at
        FROM motorcycles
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

const create = ({ customer_id, brand, model, year, license_plate, vin }) => {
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

    return getById(result.lastInsertRowid)
}

const update = (id, { customer_id, brand, model, year, license_plate, vin }) => {
    const motorcycle = getById(id)

    if (!motorcycle) {
        return null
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
        id
    )

    return getById(id)
}

const remove = (id) => {
    const motorcycle = getById(id)

    if (!motorcycle) {
        return false
    }

    db.prepare(`
        DELETE FROM motorcycles
        WHERE id = ?
    `).run(id)

    return true
}

module.exports = {
    getAll,
    getById,
    customerExists,
    create,
    update,
    remove
}