const db = require("../database/database")

const getAll = () => {
    return db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        ORDER BY id DESC
    `).all()
}

const getById = (id) => {
    return db.prepare(`
        SELECT id, name, email, phone, address, created_at
        FROM customers
        WHERE id = ?
    `).get(id)
}

const create = ({ name, email, phone, address }) => {
    const result = db.prepare(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `).run(name, email || null, phone || null, address || null)

    return getById(result.lastInsertRowid)
}

const update = (id, { name, email, phone, address }) => {
    const customer = getById(id)

    if (!customer) {
        return null
    }

    db.prepare(`
        UPDATE customers
        SET name = ?, email = ?, phone = ?, address = ?
        WHERE id = ?
    `).run(name, email || null, phone || null, address || null, id)

    return getById(id)
}

const remove = (id) => {
    const customer = getById(id)

    if (!customer) {
        return false
    }

    db.prepare(`
        DELETE FROM customers
        WHERE id = ?
    `).run(id)

    return true
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
}