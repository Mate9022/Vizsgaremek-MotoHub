
require("dotenv").config()

const app = require("./app")
const db = require("./database/database")

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`MotoHub API elindult a ${PORT}-es porton.`)
})
