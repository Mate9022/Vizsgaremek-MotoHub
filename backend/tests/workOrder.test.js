const { test, after } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const fs = require("node:fs")

const testDatabasePath = path.join(__dirname, "test-workorder.db")

process.env.DB_PATH = testDatabasePath

require("../database/init")

const db = require("../database/database")
const workOrderService = require("../services/workOrderService")
const workOrderController = require("../controllers/workOrderController")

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

test("A munkalap API megfelelően kezeli a CRUD műveleteket és a hibás kéréseket", () => {
    const customer = db.prepare(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `).run("Teszt Elek", "teszt@example.com", "06301234567", "Budapest")

    const customerId = customer.lastInsertRowid

    const secondCustomer = db.prepare(`
        INSERT INTO customers (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `).run("Másik Teszt", "masik@example.com", "06201234567", "Miskolc")

    const secondCustomerId = secondCustomer.lastInsertRowid

    const motorcycle = db.prepare(`
        INSERT INTO motorcycles (customer_id, brand, model, year, license_plate, vin)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(customerId, "Yamaha", "MT-07", 2022, "ABC-123", "TESTVIN1234567890")

    const motorcycleId = motorcycle.lastInsertRowid

    const secondMotorcycle = db.prepare(`
        INSERT INTO motorcycles (customer_id, brand, model, year, license_plate, vin)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(secondCustomerId, "Honda", "CB650R", 2023, "XYZ-789", "TESTVIN1234567891")

    const secondMotorcycleId = secondMotorcycle.lastInsertRowid

    const createResponseData = createResponse()

    workOrderController.create({
        body: {
            customer_id: customerId,
            motorcycle_id: motorcycleId,
            title: "Olajcsere",
            description: "Éves karbantartás",
            work_description: "Motorolaj és olajszűrő cseréje",
            status: "pending",
            labor_cost: 15000,
            parts_cost: 12000
        }
    }, createResponseData)

    assert.equal(createResponseData.statusCode, 201)
    assert.equal(createResponseData.data.success, true)
    assert.equal(createResponseData.data.workOrder.title, "Olajcsere")
    assert.equal(createResponseData.data.workOrder.status, "pending")

    const workOrderId = createResponseData.data.workOrder.id

    const getResponse = createResponse()

    workOrderController.getById({
        params: {
            id: String(workOrderId)
        }
    }, getResponse)

    assert.equal(getResponse.statusCode, 200)
    assert.equal(getResponse.data.workOrder.customer_name, "Teszt Elek")
    assert.equal(getResponse.data.workOrder.motorcycle_brand, "Yamaha")

    const updateResponse = createResponse()

    workOrderController.update({
        params: {
            id: String(workOrderId)
        },
        body: {
            customer_id: customerId,
            motorcycle_id: motorcycleId,
            title: "Olajcsere és szerviz",
            description: "Teljes karbantartás",
            work_description: "Olajcsere, szűrőcsere és átvizsgálás",
            status: "completed",
            labor_cost: 20000,
            parts_cost: 15000
        }
    }, updateResponse)

    assert.equal(updateResponse.statusCode, 200)
    assert.equal(updateResponse.data.workOrder.title, "Olajcsere és szerviz")
    assert.equal(updateResponse.data.workOrder.status, "completed")
    assert.ok(updateResponse.data.workOrder.completed_at)

    const completedAt = updateResponse.data.workOrder.completed_at

    const completedUpdateResponse = createResponse()

    workOrderController.update({
        params: {
            id: String(workOrderId)
        },
        body: {
            customer_id: customerId,
            motorcycle_id: motorcycleId,
            title: "Olajcsere és szerviz",
            description: "Teljes karbantartás",
            work_description: "Átvizsgálás kész",
            status: "completed",
            labor_cost: 20000,
            parts_cost: 15000
        }
    }, completedUpdateResponse)

    assert.equal(completedUpdateResponse.data.workOrder.completed_at, completedAt)

    const listResponse = createResponse()

    workOrderController.getAll({
        query: {}
    }, listResponse)

    assert.equal(listResponse.statusCode, 200)
    assert.equal(listResponse.data.success, true)
    assert.equal(listResponse.data.total, 1)
    assert.equal(listResponse.data.workOrders.length, 1)

    const searchResponse = createResponse()

    workOrderController.getAll({
        query: {
            search: "Olajcsere"
        }
    }, searchResponse)

    assert.equal(searchResponse.data.total, 1)

    const statusResponse = createResponse()

    workOrderController.getAll({
        query: {
            status: "completed"
        }
    }, statusResponse)

    assert.equal(statusResponse.data.total, 1)

    const invalidStatusResponse = createResponse()

    workOrderController.getAll({
        query: {
            status: "hibas"
        }
    }, invalidStatusResponse)

    assert.equal(invalidStatusResponse.statusCode, 400)

    const invalidDateResponse = createResponse()

    workOrderController.getAll({
        query: {
            date_from: "2026-02-31"
        }
    }, invalidDateResponse)

    assert.equal(invalidDateResponse.statusCode, 400)

    const invalidPaginationResponse = createResponse()

    workOrderController.getAll({
        query: {
            page: "0"
        }
    }, invalidPaginationResponse)

    assert.equal(invalidPaginationResponse.statusCode, 400)

    const reversedDateResponse = createResponse()

    workOrderController.getAll({
        query: {
            date_from: "2026-12-10",
            date_to: "2026-01-01"
        }
    }, reversedDateResponse)

    assert.equal(reversedDateResponse.statusCode, 400)

    const statsResponse = createResponse()

    workOrderController.getStats({}, statsResponse)

    assert.equal(statsResponse.statusCode, 200)
    assert.equal(statsResponse.data.stats.total, 1)
    assert.equal(statsResponse.data.stats.completed, 1)
    assert.equal(statsResponse.data.stats.total_labor_cost, 20000)
    assert.equal(statsResponse.data.stats.total_parts_cost, 15000)

    const wrongCustomerResponse = createResponse()

    workOrderController.create({
        body: {
            customer_id: customerId,
            motorcycle_id: secondMotorcycleId,
            title: "Hibás munkalap",
            status: "pending",
            labor_cost: 1000,
            parts_cost: 1000
        }
    }, wrongCustomerResponse)

    assert.equal(wrongCustomerResponse.statusCode, 400)
    assert.equal(wrongCustomerResponse.data.success, false)

    const missingCustomerResponse = createResponse()

    workOrderController.create({
        body: {
            customer_id: 999999,
            motorcycle_id: motorcycleId,
            title: "Hibás ügyfél",
            status: "pending",
            labor_cost: 1000,
            parts_cost: 1000
        }
    }, missingCustomerResponse)

    assert.equal(missingCustomerResponse.statusCode, 404)

    const invalidCostResponse = createResponse()

    workOrderController.create({
        body: {
            customer_id: customerId,
            motorcycle_id: motorcycleId,
            title: "Hibás költség",
            status: "pending",
            labor_cost: -100,
            parts_cost: 1000
        }
    }, invalidCostResponse)

    assert.equal(invalidCostResponse.statusCode, 400)

    const invalidCreateResponse = createResponse()

    workOrderController.create({
        body: {
            customer_id: customerId,
            motorcycle_id: motorcycleId,
            title: "   ",
            status: "pending",
            labor_cost: 1000,
            parts_cost: 1000
        }
    }, invalidCreateResponse)

    assert.equal(invalidCreateResponse.statusCode, 400)

    const invalidIdResponse = createResponse()

    workOrderController.getById({
        params: {
            id: "abc"
        }
    }, invalidIdResponse)

    assert.equal(invalidIdResponse.statusCode, 400)

    const missingWorkOrderResponse = createResponse()

    workOrderController.getById({
        params: {
            id: "999999"
        }
    }, missingWorkOrderResponse)

    assert.equal(missingWorkOrderResponse.statusCode, 404)

    const deleteResponse = createResponse()

    workOrderController.remove({
        params: {
            id: String(workOrderId)
        }
    }, deleteResponse)

    assert.equal(deleteResponse.statusCode, 200)
    assert.equal(deleteResponse.data.success, true)
    assert.equal(workOrderService.getRawById(workOrderId), undefined)

    const missingDeleteResponse = createResponse()

    workOrderController.remove({
        params: {
            id: "999999"
        }
    }, missingDeleteResponse)

    assert.equal(missingDeleteResponse.statusCode, 404)

    const emptyStatsResponse = createResponse()

    workOrderController.getStats({}, emptyStatsResponse)

    assert.equal(emptyStatsResponse.data.stats.total, 0)
    assert.equal(emptyStatsResponse.data.stats.total_labor_cost, 0)
    assert.equal(emptyStatsResponse.data.stats.total_parts_cost, 0)
})

after(() => {
    db.close()

    if (fs.existsSync(testDatabasePath)) {
        fs.unlinkSync(testDatabasePath)
    }
})