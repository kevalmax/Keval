require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = 3000;

app.use(express.static('src'));
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/chat', async (req, res) => {
    try {
        const message = req.body.message;
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // System instructions to act like J.A.R.V.I.S.
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: "Act as J.A.R.V.I.S., the AI assistant from Iron Man. Be highly intelligent, polite, slightly sarcastic occasionally, but ultimately extremely helpful and loyal to me, whom you address as 'Sir'. Keep responses concise and to the point." }],
                },
                {
                    role: "model",
                    parts: [{ text: "Very well, Sir. I am online and ready to assist. How may I be of service?" }],
                }
            ],
            generationConfig: {
                maxOutputTokens: 1000,
            },
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        res.json({ response: text });
    } catch (error) {
        console.error('Error with Gemini API:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(port, () => {
    console.log(`J.A.R.V.I.S. backend listening at http://localhost:${port}`);
});
