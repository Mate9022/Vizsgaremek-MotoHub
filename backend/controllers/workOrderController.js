const workOrderService = require("../services/workOrderService")

const {
    isValidDate,
    isValidId,
    isValidCost,
    isValidStatus
} = require("../utils/validation")

const getAll = (req, res) => {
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

    if (status && !isValidStatus(status)) {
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

    const result = workOrderService.getAll({
        search,
        status,
        date_from,
        date_to,
        page,
        limit
    })

    res.json({
        success: true,
        ...result
    })
}

const getStats = (req, res) => {
    const stats = workOrderService.getStats()

    res.json({
        success: true,
        stats
    })
}

const getById = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalapazonosító"
        })
    }

    const workOrder = workOrderService.getById(id)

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
}

const create = (req, res) => {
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

    if (!isValidStatus(status)) {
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

    const customer = workOrderService.customerExists(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    const motorcycle = workOrderService.motorcycleBelongsToCustomer(
        customer_id,
        motorcycle_id
    )

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A kiválasztott motor nem tartozik az ügyfélhez"
        })
    }

    const workOrder = workOrderService.create({
        customer_id,
        motorcycle_id,
        title,
        description,
        work_description,
        status,
        labor_cost,
        parts_cost
    })

    res.status(201).json({
        success: true,
        message: "Munkalap sikeresen létrehozva",
        workOrder
    })
}

const update = (req, res) => {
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

    const existingWorkOrder = workOrderService.getRawById(id)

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

    if (!isValidStatus(status)) {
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

    const customer = workOrderService.customerExists(customer_id)

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: "Az ügyfél nem található"
        })
    }

    const motorcycle = workOrderService.motorcycleBelongsToCustomer(
        customer_id,
        motorcycle_id
    )

    if (!motorcycle) {
        return res.status(400).json({
            success: false,
            message: "A kiválasztott motor nem tartozik az ügyfélhez"
        })
    }

    const workOrder = workOrderService.update(id, {
        customer_id,
        motorcycle_id,
        title,
        description,
        work_description,
        status,
        labor_cost,
        parts_cost
    })

    res.json({
        success: true,
        message: "Munkalap sikeresen módosítva",
        workOrder
    })
}

const remove = (req, res) => {
    const { id } = req.params

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: "Érvénytelen munkalapazonosító"
        })
    }

    const deleted = workOrderService.remove(id)

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "A munkalap nem található"
        })
    }

    res.json({
        success: true,
        message: "Munkalap sikeresen törölve"
    })
}

module.exports = {
    getAll,
    getStats,
    getById,
    create,
    update,
    remove
}