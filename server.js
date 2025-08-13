const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const twilio = require("twilio");

const app = express();

// Middleware
app.use(bodyParser.json());

// ✅ Allow all origins (CORS fix for dev)
app.use(cors({
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

// Twilio credentials
const accountSid = "AC77cc33a4a0be1a884ab42bfd5c3dc000";
const authToken = "1fdce9d2306a0657ff79eb1c05e323fc";
const client = twilio(accountSid, authToken);

// Store OTPs temporarily
let otpStore = {};

// ✅ Route to send OTP
app.post("/send-otp", async (req, res) => {
    try {
        const { user } = req.body; // WhatsApp number like +919876543210
        if (!user) {
            return res.status(400).json({ error: "User (phone) is required" });
        }

        // Generate random 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000);
        otpStore[user] = otp;

        // Send OTP via WhatsApp using Twilio
        await client.messages.create({
            from: "whatsapp:+14155238886", // Twilio WhatsApp sandbox number
            body: `Your OTP is: ${otp}`,
            to: `whatsapp:${user}`
        });

        res.json({ message: "OTP sent successfully" });
    } catch (err) {
        console.error("Error sending OTP:", err);
        res.status(500).json({ error: "Failed to send OTP" });
    }
});

// ✅ Route to verify OTP
app.post("/verify-otp", (req, res) => {
    const { user, otp } = req.body;
    if (!user || !otp) {
        return res.status(400).json({ error: "User and OTP are required" });
    }

    if (otpStore[user] && otpStore[user] == otp) {
        delete otpStore[user]; // Clear OTP after successful verification
        return res.json({ message: "OTP verified successfully" });
    }

    res.status(400).json({ error: "Invalid OTP" });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`✅ Server running on http://127.0.0.1:${PORT}`);
});
