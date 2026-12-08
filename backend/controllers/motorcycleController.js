
const motorcycleService = require("../services/motorcycleService")

const {
    isValidId
} = require("../utils/validation")

const getAll = (req, res) => {
    const motorcycles = motorcycleService.getAll()

    res.json({
        success: true,
        motorcycles
    })
}

const getById = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen motorazonosító"
        })
    }

    const motorcycle = motorcycleService.getById(id)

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
}

const create = (req, res) => {
    const { customer_id, brand, model, year, license_plate, vin } = req.body

    if (
        !customer_id ||
        !brand ||
        !model ||
        typeof brand !== "string" ||
        typeof model !== "string" ||
        !brand.trim() ||
        !model.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a márka és a modell megadása kötelező"
        })
    }

    if (!isValidId(customer_id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfélazonosító"
        })
    }

    const customer = motorcycleService.customerExists(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "A megadott ügyfél nem található"
        })
    }

    const motorcycle = motorcycleService.create({
        customer_id,
        brand: brand.trim(),
        model: model.trim(),
        year,
        license_plate,
        vin
    })

    res.status(201).json({
        success: true,
        message: "Motor sikeresen létrehozva",
        motorcycle
    })
}

const update = (req, res) => {
    const { id } = req.params
    const { customer_id, brand, model, year, license_plate, vin } = req.body

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen motorazonosító"
        })
    }

    if (
        !customer_id ||
        !brand ||
        !model ||
        typeof brand !== "string" ||
        typeof model !== "string" ||
        !brand.trim() ||
        !model.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Az ügyfél, a márka és a modell megadása kötelező"
        })
    }

    if (!isValidId(customer_id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen ügyfélazonosító"
        })
    }

    const motorcycle = motorcycleService.getById(id)

    if (!motorcycle) {
        return res.status(404).json({
            success: false,
            message: "A motor nem található"
        })
    }

    const customer = motorcycleService.customerExists(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "A megadott ügyfél nem található"
        })
    }

    const updatedMotorcycle = motorcycleService.update(id, {
        customer_id,
        brand: brand.trim(),
        model: model.trim(),
        year,
        license_plate,
        vin
    })

    res.json({
        success: true,
        message: "Motor sikeresen módosítva",
        motorcycle: updatedMotorcycle
    })
}

const remove = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen motorazonosító"
        })
    }

    const deleted = motorcycleService.remove(id)

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "A motor nem található"
        })
    }

    res.json({
        success: true,
        message: "Motor sikeresen törölve"
    })
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
}
