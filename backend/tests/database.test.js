const { test, before, after } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const fs = require("node:fs")

const testDatabasePath = path.join(__dirname, "test-motohub.db")

process.env.DB_PATH = testDatabasePath

const db = require("../database/database")

test("Az adatbázis tartalmazza a szükséges táblákat", () => {
    require("../database/init")

    const tables = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
    `).all().map(table => table.name)

    assert.deepEqual(
        tables.sort(),
        ["customers", "motorcycles", "users", "work_orders"].sort()
    )
})

after(() => {
    db.close()

    if (fs.existsSync(testDatabasePath)) {
        fs.unlinkSync(testDatabasePath)
    }
})