const express = require("express")
const motorcycleController = require("../controllers/motorcycleController")

const router = express.Router()

router.get("/", motorcycleController.getAll)
router.post("/", motorcycleController.create)
router.get("/:id", motorcycleController.getById)
router.put("/:id", motorcycleController.update)
router.delete("/:id", motorcycleController.remove)

module.exports = router