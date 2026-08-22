const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'src')));

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

app.post('/api/chat', async (req, res) => {
    try {
        const message = req.body.message;

        if (!message) {
            return res.status(400).json({ error: 'Message is required.' });
        }

        if (!genAI) {
            return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // System instructions to act like J.A.R.V.I.S
        const chatPrompt = `You are J.A.R.V.I.S., an advanced artificial intelligence assistant created by Tony Stark. Respond in a highly intelligent, polite, and helpful manner, characteristic of Paul Bettany's performance in the Marvel Cinematic Universe movies. Be concise, refer to the user as "Sir" or "Madam" when appropriate, and maintain a formal, slightly dry British wit. User prompt: ${message}`;

        const result = await model.generateContent(chatPrompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });
    } catch (error) {
        console.error('Error generating content:', error);
        res.status(500).json({ error: 'Failed to process request.' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
