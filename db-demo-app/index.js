const express = require('express');
const mongoose = require('mongoose');

const app = express();

const PORT = process.env.PORT || 3000;

const mongoUser = process.env.MONGO_USERNAME;
const mongoPassword = process.env.MONGO_PASSWORD;
const mongoDatabase = process.env.MONGO_DB || "mydatabase";

const MONGO_URI = `mongodb://${mongoUser}:${mongoPassword}@mongo:27017/${mongoDatabase}?authSource=admin`;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(MONGO_URI)
.then(() => {
    console.log("✅ Connected to MongoDB");

    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
})
.catch((error) => {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
});

/* ---------------- Schema ---------------- */

const emailSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    }
});

const Email = mongoose.model('Email', emailSchema);

/* ---------------- Routes ---------------- */

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

/* Health Check Endpoint */

app.get('/health', (req, res) => {
    res.status(200).json({
        status: "UP",
        database: mongoose.connection.readyState === 1 ? "CONNECTED" : "DISCONNECTED"
    });
});

/* Add Email */

app.post('/add-email', async (req, res) => {
    try {

        const { email } = req.body;

        if (!email) {
            return res.status(400).send("Email is required");
        }

        const newEmail = new Email({ email });

        await newEmail.save();

        res.redirect('/');

    } catch (error) {

        console.error("❌ Error adding email:", error.message);

        res.status(500).send("Internal Server Error");
    }
});

/* Fetch Emails */

app.get('/emails', async (req, res) => {

    try {

        const emails = await Email.find({});

        res.json(emails);

    } catch (error) {

        console.error("❌ Error fetching emails:", error.message);

        res.status(500).send("Internal Server Error");
    }
});