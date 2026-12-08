const allowedStatuses = [
    "pending",
    "in_progress",
    "completed",
    "cancelled"
]

const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`)

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
}

const isValidId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0
}

const isValidCost = (cost) => {
    return Number.isFinite(Number(cost)) && Number(cost) >= 0
}

const isValidStatus = (status) => {
    return allowedStatuses.includes(status)
}

module.exports = {
    allowedStatuses,
    isValidDate,
    isValidId,
    isValidCost,
    isValidStatus
}