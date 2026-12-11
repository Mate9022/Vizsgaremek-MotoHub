const { test, after } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const fs = require("node:fs")

const testDatabasePath = path.join(__dirname, "test-customer.db")

process.env.DB_PATH = testDatabasePath

require("../database/init")

const db = require("../database/database")
const customerService = require("../services/customerService")
const customerController = require("../controllers/customerController")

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

test("Az ügyfél API megfelelően kezeli a CRUD műveleteket és a hibás kéréseket", () => {
    const listResponse = createResponse()

    customerController.getAll({}, listResponse)

    assert.equal(listResponse.statusCode, 200)
    assert.equal(listResponse.data.success, true)
    assert.deepEqual(listResponse.data.customers, [])

    const createResponseData = createResponse()

    customerController.create({
        body: {
            name: "Teszt Elek",
            email: "teszt@example.com",
            phone: "06301234567",
            address: "Budapest"
        }
    }, createResponseData)

    assert.equal(createResponseData.statusCode, 201)
    assert.equal(createResponseData.data.success, true)
    assert.equal(createResponseData.data.customer.name, "Teszt Elek")

    const customerId = createResponseData.data.customer.id

    const getResponse = createResponse()

    customerController.getById({
        params: {
            id: String(customerId)
        }
    }, getResponse)

    assert.equal(getResponse.statusCode, 200)
    assert.equal(getResponse.data.customer.email, "teszt@example.com")

    const updateResponse = createResponse()

    customerController.update({
        params: {
            id: String(customerId)
        },
        body: {
            name: "Módosított Teszt Elek",
            email: "modositott@example.com",
            phone: "06201234567",
            address: "Miskolc"
        }
    }, updateResponse)

    assert.equal(updateResponse.statusCode, 200)
    assert.equal(updateResponse.data.customer.name, "Módosított Teszt Elek")
    assert.equal(updateResponse.data.customer.address, "Miskolc")

    const invalidIdResponse = createResponse()

    customerController.getById({
        params: {
            id: "abc"
        }
    }, invalidIdResponse)

    assert.equal(invalidIdResponse.statusCode, 400)
    assert.equal(invalidIdResponse.data.success, false)

    const missingCustomerResponse = createResponse()

    customerController.getById({
        params: {
            id: "999999"
        }
    }, missingCustomerResponse)

    assert.equal(missingCustomerResponse.statusCode, 404)
    assert.equal(missingCustomerResponse.data.success, false)

    const invalidCreateResponse = createResponse()

    customerController.create({
        body: {
            name: "   "
        }
    }, invalidCreateResponse)

    assert.equal(invalidCreateResponse.statusCode, 400)
    assert.equal(invalidCreateResponse.data.success, false)

    const deleteResponse = createResponse()

    customerController.remove({
        params: {
            id: String(customerId)
        }
    }, deleteResponse)

    assert.equal(deleteResponse.statusCode, 200)
    assert.equal(deleteResponse.data.success, true)

    assert.equal(customerService.getById(customerId), undefined)

    const missingDeleteResponse = createResponse()

    customerController.remove({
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