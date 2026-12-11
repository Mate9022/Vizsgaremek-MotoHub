const { test, after } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const fs = require("node:fs")
const jwt = require("jsonwebtoken")

const testDatabasePath = path.join(__dirname, "test-auth.db")

process.env.DB_PATH = testDatabasePath
process.env.JWT_SECRET = "moto-hub-test-secret"
process.env.JWT_EXPIRES_IN = "1h"

require("../database/init")

const db = require("../database/database")
const authService = require("../services/authService")

test("A regisztráció és bejelentkezés megfelelően működik", async () => {
    const registration = await authService.register({
        name: "Teszt Elek",
        email: "teszt@example.com",
        password: "Teszt1234"
    })

    assert.equal(registration.success, true)
    assert.ok(registration.userId)

    const storedUser = db.prepare(`
        SELECT id, name, email, password
        FROM users
        WHERE email = ?
    `).get("teszt@example.com")

    assert.ok(storedUser)
    assert.notEqual(storedUser.password, "Teszt1234")

    const duplicateRegistration = await authService.register({
        name: "Teszt Elek",
        email: "teszt@example.com",
        password: "Teszt1234"
    })

    assert.equal(duplicateRegistration.success, false)
    assert.equal(duplicateRegistration.status, 409)

    const login = await authService.login({
        email: "teszt@example.com",
        password: "Teszt1234"
    })

    assert.ok(login.token)
    assert.equal(login.user.email, "teszt@example.com")
    assert.equal(login.user.name, "Teszt Elek")
    assert.equal(login.user.password, undefined)

    const decodedToken = jwt.verify(login.token, process.env.JWT_SECRET)

    assert.equal(decodedToken.id, registration.userId)
    assert.equal(decodedToken.email, "teszt@example.com")

    const wrongPasswordLogin = await authService.login({
        email: "teszt@example.com",
        password: "HibasJelszo"
    })

    assert.equal(wrongPasswordLogin, null)

    const unknownUserLogin = await authService.login({
        email: "nemletezo@example.com",
        password: "Teszt1234"
    })

    assert.equal(unknownUserLogin, null)
})

after(() => {
    db.close()

    if (fs.existsSync(testDatabasePath)) {
        fs.unlinkSync(testDatabasePath)
    }
})