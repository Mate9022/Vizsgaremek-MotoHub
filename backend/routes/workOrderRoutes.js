const express = require("express")
const workOrderController = require("../controllers/workOrderController")

const router = express.Router()

router.get("/", workOrderController.getAll)
router.get("/stats", workOrderController.getStats)
router.get("/:id", workOrderController.getById)
router.post("/", workOrderController.create)
router.put("/:id", workOrderController.update)
router.delete("/:id", workOrderController.remove)

module.exports = router