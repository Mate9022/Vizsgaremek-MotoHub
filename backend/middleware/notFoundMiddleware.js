const notFoundMiddleware = (req, res, next) => {
    const error = new Error(`Nem található végpont: ${req.originalUrl}`)
    error.statusCode = 404

    next(error)
}

module.exports = notFoundMiddleware