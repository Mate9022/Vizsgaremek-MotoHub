
const customerService = require("../services/customerService")

const {
    isValidId
} = require("../utils/validation")

const getAll = (req, res) => {
    const customers = customerService.getAll()

    res.json({
        success: true,
        customers
    })
}

const getById = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfélazonosító"
        })
    }

    const customer = customerService.getById(id)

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
}

const create = (req, res) => {
    const { name, email, phone, address } = req.body

    if (
        typeof name !== "string" ||
        !name.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "A név megadása kötelező"
        })
    }

    const customer = customerService.create({
        name: name.trim(),
        email,
        phone,
        address
    })

    res.status(201).json({
        success: true,
        message: "Ügyfél sikeresen létrehozva",
        customer
    })
}

const update = (req, res) => {
    const { id } = req.params
    const { name, email, phone, address } = req.body

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfélazonosító"
        })
    }

    if (
        typeof name !== "string" ||
        !name.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "A név megadása kötelező"
        })
    }

    const customer = customerService.update(id, {
        name: name.trim(),
        email,
        phone,
        address
    })

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    res.json({
        success: true,
        message: "Ügyfél sikeresen módosítva",
        customer
    })
}

const remove = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfélazonosító"
        })
    }

    const deleted = customerService.remove(id)

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    res.json({
        success: true,
        message: "Ügyfél sikeresen törölve"
    })
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
}
