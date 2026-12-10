const errorMiddleware = (err, req, res, next) => {
    console.error(err.stack)

    const statusCode = err.statusCode || 500

    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "Belső szerverhiba történt"
            : err.message
    })
}

module.exports = errorMiddleware