const express = require("express")
const app = express()
const cors = require("cors")
app.use(cors())

const { MongoClient } = require("mongodb")

const MONGO_URL = "mongodb://admin:pass2026@mongo:27017/"
const client = new MongoClient(MONGO_URL)

app.use(express.json())

let db;

async function startServer() {
    await client.connect()
    console.log("Connected to MongoDB")

    db = client.db("Demo_learn_mongo")

    app.listen(5001, () => {
        console.log("Server running on 5001")
    })
}

app.get("/getData", async (req, res) => {
    const data = await db.collection("users").find({}).toArray()
    res.json(data)
})

app.post("/addData", async (req, res) => {
    const inputData = req.body

    const result = await db.collection("users").insertOne(inputData)

    res.json({
        message: "Data inserted",
        id: result.insertedId
    })
})

app.get("/health", (req, res) => {
    res.json({
        status: "running",
        service: "backend",
        time: new Date()
    })
})

startServer()