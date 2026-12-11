const { test, after } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const fs = require("node:fs")

const testDatabasePath = path.join(__dirname, "test-motorcycle.db")

process.env.DB_PATH = testDatabasePath

require("../database/init")

const db = require("../database/database")
const motorcycleService = require("../services/motorcycleService")
const motorcycleController = require("../controllers/motorcycleController")

const createResponse = () => {
    const response = {
        statusCode: 200,
        data: null
    }

    response.status = (code) => {
        response.statusCode = code
        return response
    }

    response.json = (data) => {
        response.data = data
        return response
    }

    return response
}

test("A motor API megfelelően kezeli a CRUD műveleteket és a hibás kéréseket", () => {
    const customer = db.prepare(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `).run("Teszt Elek", "teszt@example.com", "06301234567", "Budapest")

    const customerId = customer.lastInsertRowid

    const listResponse = createResponse()

    motorcycleController.getAll({}, listResponse)

    assert.equal(listResponse.statusCode, 200)
    assert.equal(listResponse.data.success, true)
    assert.deepEqual(listResponse.data.motorcycles, [])

    const createResponseData = createResponse()

    motorcycleController.create({
        body: {
            customer_id: customerId,
            brand: "Yamaha",
            model: "MT-07",
            year: 2022,
            license_plate: "ABC-123",
            vin: "TESTVIN1234567890"
        }
    }, createResponseData)

    assert.equal(createResponseData.statusCode, 201)
    assert.equal(createResponseData.data.success, true)
    assert.equal(createResponseData.data.motorcycle.brand, "Yamaha")

    const motorcycleId = createResponseData.data.motorcycle.id

    const getResponse = createResponse()

    motorcycleController.getById({
        params: {
            id: String(motorcycleId)
        }
    }, getResponse)

    assert.equal(getResponse.statusCode, 200)
    assert.equal(getResponse.data.motorcycle.model, "MT-07")

    const updateResponse = createResponse()

    motorcycleController.update({
        params: {
            id: String(motorcycleId)
        },
        body: {
            customer_id: customerId,
            brand: "Honda",
            model: "CB650R",
            year: 2023,
            license_plate: "XYZ-789",
            vin: "UPDATEDVIN1234567"
        }
    }, updateResponse)

    assert.equal(updateResponse.statusCode, 200)
    assert.equal(updateResponse.data.motorcycle.brand, "Honda")
    assert.equal(updateResponse.data.motorcycle.model, "CB650R")

    const invalidIdResponse = createResponse()

    motorcycleController.getById({
        params: {
            id: "abc"
        }
    }, invalidIdResponse)

    assert.equal(invalidIdResponse.statusCode, 400)
    assert.equal(invalidIdResponse.data.success, false)

    const missingMotorcycleResponse = createResponse()

    motorcycleController.getById({
        params: {
            id: "999999"
        }
    }, missingMotorcycleResponse)

    assert.equal(missingMotorcycleResponse.statusCode, 404)
    assert.equal(missingMotorcycleResponse.data.success, false)

    const missingCustomerResponse = createResponse()

    motorcycleController.create({
        body: {
            customer_id: 999999,
            brand: "Suzuki",
            model: "GSX-R"
        }
    }, missingCustomerResponse)

    assert.equal(missingCustomerResponse.statusCode, 404)
    assert.equal(missingCustomerResponse.data.success, false)

    const invalidCreateResponse = createResponse()

    motorcycleController.create({
        body: {
            customer_id: customerId,
            brand: "",
            model: "MT-09"
        }
    }, invalidCreateResponse)

    assert.equal(invalidCreateResponse.statusCode, 400)
    assert.equal(invalidCreateResponse.data.success, false)

    const deleteResponse = createResponse()

    motorcycleController.remove({
        params: {
            id: String(motorcycleId)
        }
    }, deleteResponse)

    assert.equal(deleteResponse.statusCode, 200)
    assert.equal(deleteResponse.data.success, true)
    assert.equal(motorcycleService.getById(motorcycleId), undefined)

    const missingDeleteResponse = createResponse()

    motorcycleController.remove({
        params: {
            id: "999999"
        }
    }, missingDeleteResponse)

    assert.equal(missingDeleteResponse.statusCode, 404)
    assert.equal(missingDeleteResponse.data.success, false)
})

after(() => {
    db.close()

    if (fs.existsSync(testDatabasePath)) {
        fs.unlinkSync(testDatabasePath)
    }
})