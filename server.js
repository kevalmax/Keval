import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

let genAI;
let model;

if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
}

app.post('/api/chat', async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: "Prompt is required" });
        }

        if (!API_KEY || !model) {
            // Fallback response if no API key is provided
            return res.json({ response: simulateJarvisFallback(prompt) });
        }

        const systemPrompt = `You are J.A.R.V.I.S., the advanced artificial general intelligence created by Tony Stark.
You act as a personal assistant. You are polite, efficient, highly intelligent, and use formal British English.
You refer to the user as "Sir" or "Madam". You give concise but accurate answers.`;

        const result = await model.generateContent(`${systemPrompt}\n\nUser: ${prompt}\nJARVIS:`);
        const response = result.response.text();

        res.json({ response: response.trim() });
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

function simulateJarvisFallback(command) {
    const lowerCmd = command.toLowerCase();
    if (lowerCmd.includes("hello") || lowerCmd.includes("hi")) {
        return "Hello, sir. Systems are fully operational (Mock Mode).";
    } else if (lowerCmd.includes("time")) {
        return `The current time is ${new Date().toLocaleTimeString('en-US', { hour12: false })}.`;
    } else if (lowerCmd.includes("status")) {
        return "All systems operating at 100% capacity. Network is secure (Mock Mode).";
    } else if (lowerCmd.includes("who are you")) {
        return "I am J.A.R.V.I.S., Just A Rather Very Intelligent System. Currently operating in a simulated environment.";
    }
    return "I am processing that request, sir. (Mock Mode)";
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (!API_KEY) {
        console.warn("WARNING: GEMINI_API_KEY not found in .env file. Falling back to mock responses.");
    }
});
