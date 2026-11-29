const express = require("express")
const db = require("../database/database")
const bcrypt = require("bcrypt")

const router = express.Router()

router.post("/register", async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Minden mező kitöltése kötelező"
        })
    }

    const existingUser = db.prepare("SELECT id FROM users WHERE email = ?").get(email)

    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "Ezzel az e-mail címmel már létezik felhasználó"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const insertUser = db.prepare(`
        INSERT INTO users (name, email, password)
        VALUES (?, ?, ?)
    `)

    insertUser.run(name, email, hashedPassword)

    return res.status(201).json({
        success: true,
        message: "Sikeres regisztráció"
    })
})

router.post("/login", async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Az e-mail és a jelszó megadása kötelező"
        })
    }

    const user = db.prepare("SELECT id, name, email, password FROM users WHERE email = ?").get(email)

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Hibás e-mail cím vagy jelszó"
        })
    }

    const passwordMatch = await bcrypt.compare(password, user.password)

    if (!passwordMatch) {
        return res.status(401).json({
            success: false,
            message: "Hibás e-mail cím vagy jelszó"
        })
    }

    return res.status(200).json({
        success: true,
        message: "Sikeres bejelentkezés",
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    })
})

module.exports = router