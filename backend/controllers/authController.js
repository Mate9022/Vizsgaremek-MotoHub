const authService = require("../services/authService")

const register = async (req, res) => {
    const { name, email, password } = req.body

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            success: false,
            message: "Minden mező kitöltése kötelező"
        })
    }

    try {
        const result = await authService.register({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password
        })

        if (!result.success) {
            return res.status(result.status).json({
                success: false,
                message: result.message
            })
        }

        return res.status(201).json({
            success: true,
            message: "Sikeres regisztráció"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Hiba történt a regisztráció során"
        })
    }
}

const login = async (req, res) => {
    const { email, password } = req.body

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            success: false,
            message: "Az e-mail és a jelszó megadása kötelező"
        })
    }

    try {
        const user = await authService.login({
            email: email.trim().toLowerCase(),
            password
        })

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Hibás e-mail cím vagy jelszó"
            })
      w  }

        return res.status(200).json({
            success: true,
            message: "Sikeres bejelentkezés",
            token: user.token,
            user: user.user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Hiba történt a bejelentkezés során"
        })
    }
}

module.exports = {
    register,
    login
}