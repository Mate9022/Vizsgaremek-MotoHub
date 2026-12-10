
const db = require("../database/database")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const getUserByEmail = (email) => {
    return db.prepare(`
        SELECT id, name, email, password
        FROM users
        WHERE email = ?
    `).get(email)
}

const register = async ({ name, email, password }) => {
    const existingUser = getUserByEmail(email)

    if (existingUser) {
        return {
            success: false,
            status: 409,
            message: "Ezzel az e-mail címmel már létezik felhasználó"
        }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const insertUser = db.prepare(`
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `)

    const result = insertUser.run(name, email, hashedPassword)

    return {
        success: true,
        userId: result.lastInsertRowid
    }
}

const login = async ({ email, password }) => {
    const user = getUserByEmail(email)

    if (!user) {
        return null
    }

    const passwordMatch = await bcrypt.compare(password, user.password)

    if (!passwordMatch) {
        return null
    }

    const token = jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    )

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    }
}

module.exports = {
    register,
    login
}
